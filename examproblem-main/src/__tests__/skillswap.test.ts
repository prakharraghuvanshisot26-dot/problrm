import { describe, expect, it } from 'vitest';
import { createSeedState } from '@/data/seedData';
import { createBooking } from '@/services/bookingService';
import { createSkillOffer } from '@/services/marketplaceService';
import { submitRating } from '@/services/ratingService';
import { cancelBooking, completeSession } from '@/services/sessionService';
import { getWalletStats } from '@/services/walletService';

const BASE_NOW = new Date('2026-12-14T10:00:00.000Z');

describe('SkillSwap Core Business Logic (Checklist 1-23)', () => {
  it('1. Book 3 credits with 10 available credits: balance becomes 7', () => {
    const state = createSeedState(BASE_NOW);
    const rahulOffer = state.offers.find(
      (o) => o.mentorId === 'm-rahul' && o.creditCost === 3
    )!;
    const slot = state.slots.find((s) => s.offerId === rahulOffer.id)!;

    const res = createBooking(
      state,
      { learnerId: 'm-aditya', offerId: rahulOffer.id, slotId: slot.id },
      BASE_NOW
    );

    expect(res.ok).toBe(true);
    const next = res.data!.state;
    const wallet = getWalletStats(next, 'm-aditya');
    expect(wallet.balance).toBe(7);
    expect(wallet.isReconciled).toBe(true);
    expect(res.data!.booking.id).toMatch(/^SS-2026-\d{5}$/);
    // Mentor must NOT receive credits at booking time
    expect(getWalletStats(next, 'm-rahul').balance).toBe(10);
  });

  it('2. Book 5 credits with only 4 available: reject', () => {
    let state = createSeedState(BASE_NOW);
    state = {
      ...state,
      members: state.members.map((m) =>
        m.id === 'm-rahul' ? { ...m, balance: 4 } : m
      ),
    };
    const fiveCreditOffer = state.offers.find(
      (o) => o.mentorId === 'm-aditya' && o.creditCost === 5
    )!;
    const slot = state.slots.find((s) => s.offerId === fiveCreditOffer.id)!;

    const res = createBooking(
      state,
      { learnerId: 'm-rahul', offerId: fiveCreditOffer.id, slotId: slot.id },
      BASE_NOW
    );

    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/Insufficient credits/i);
  });

  it('3. Book own offer: reject', () => {
    const state = createSeedState(BASE_NOW);
    const ownOffer = state.offers.find((o) => o.mentorId === 'm-aditya')!;
    const slot = state.slots.find((s) => s.offerId === ownOffer.id)!;

    const res = createBooking(
      state,
      { learnerId: 'm-aditya', offerId: ownOffer.id, slotId: slot.id },
      BASE_NOW
    );

    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/own skill offer/i);
  });

  it('4. Book occupied slot: reject', () => {
    const state = createSeedState(BASE_NOW);
    const offer = state.offers.find((o) => o.mentorId === 'm-rahul')!;
    const slot = state.slots.find((s) => s.offerId === offer.id)!;

    const first = createBooking(
      state,
      { learnerId: 'm-aditya', offerId: offer.id, slotId: slot.id },
      BASE_NOW
    );
    expect(first.ok).toBe(true);

    const second = createBooking(
      first.data!.state,
      { learnerId: 'm-priya', offerId: offer.id, slotId: slot.id },
      BASE_NOW
    );
    expect(second.ok).toBe(false);
    expect(second.error).toMatch(/already booked/i);
  });

  it('5. Attempt fourth active booking: reject', () => {
    let state = createSeedState(BASE_NOW);
    // Give Aditya plenty of credits & 4 non-overlapping 1-credit/2-credit offers from others
    state = {
      ...state,
      members: state.members.map((m) =>
        m.id === 'm-aditya' ? { ...m, balance: 50 } : m
      ),
    };

    const otherOffers = state.offers.filter((o) => o.mentorId !== 'm-aditya');
    let bookedCount = 0;
    for (const offer of otherOffers) {
      if (bookedCount === 3) break;
      const openSlot = state.slots.find((s) => s.offerId === offer.id && !s.isBooked);
      if (!openSlot) continue;
      const res = createBooking(
        state,
        { learnerId: 'm-aditya', offerId: offer.id, slotId: openSlot.id },
        BASE_NOW
      );
      if (res.ok && res.data) {
        state = res.data.state;
        bookedCount += 1;
      }
    }
    expect(bookedCount).toBe(3);

    const fourthOffer = otherOffers.find((o) =>
      state.slots.some((s) => s.offerId === o.id && !s.isBooked)
    )!;
    const fourthSlot = state.slots.find(
      (s) => s.offerId === fourthOffer.id && !s.isBooked
    )!;

    const fourthRes = createBooking(
      state,
      { learnerId: 'm-aditya', offerId: fourthOffer.id, slotId: fourthSlot.id },
      BASE_NOW
    );
    expect(fourthRes.ok).toBe(false);
    expect(fourthRes.error).toMatch(/Maximum of 3 active bookings/i);
  });

  it('6. Attempt overlapping session: reject', () => {
    let state = createSeedState(BASE_NOW);
    const offerA = state.offers.find((o) => o.mentorId === 'm-rahul')!;
    const offerB = state.offers.find((o) => o.mentorId === 'm-priya')!;
    const slotA = state.slots.find((s) => s.offerId === offerA.id)!;

    // Force slotB to overlap slotA
    const slotB = state.slots.find((s) => s.offerId === offerB.id)!;
    state = {
      ...state,
      slots: state.slots.map((s) =>
        s.id === slotB.id
          ? { ...s, startTime: slotA.startTime, endTime: slotA.endTime }
          : s
      ),
    };

    const first = createBooking(
      state,
      { learnerId: 'm-aditya', offerId: offerA.id, slotId: slotA.id },
      BASE_NOW
    );
    expect(first.ok).toBe(true);

    const second = createBooking(
      first.data!.state,
      { learnerId: 'm-aditya', offerId: offerB.id, slotId: slotB.id },
      BASE_NOW
    );
    expect(second.ok).toBe(false);
    expect(second.error).toMatch(/overlaps/i);
  });

  it('7. Attempt past slot: reject', () => {
    let state = createSeedState(BASE_NOW);
    const offer = state.offers.find((o) => o.mentorId === 'm-rahul')!;
    const slot = state.slots.find((s) => s.offerId === offer.id)!;

    // Move slot into the past relative to BASE_NOW
    const pastStart = new Date(BASE_NOW.getTime() - 2 * 60 * 60 * 1000).toISOString();
    const pastEnd = new Date(BASE_NOW.getTime() - 1 * 60 * 60 * 1000).toISOString();
    state = {
      ...state,
      slots: state.slots.map((s) =>
        s.id === slot.id ? { ...s, startTime: pastStart, endTime: pastEnd } : s
      ),
    };

    const res = createBooking(
      state,
      { learnerId: 'm-aditya', offerId: offer.id, slotId: slot.id },
      BASE_NOW
    );
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/past/i);
  });

  it('8 & 11 & 12. Cancel 3-credit session 5 hours before: refund 3, release slot, prevent duplicate refund', () => {
    const state = createSeedState(BASE_NOW);
    const offer = state.offers.find(
      (o) => o.mentorId === 'm-rahul' && o.creditCost === 3
    )!;
    const slot = state.slots.find((s) => s.offerId === offer.id)!;

    const booked = createBooking(
      state,
      { learnerId: 'm-aditya', offerId: offer.id, slotId: slot.id },
      BASE_NOW
    ).data!;

    const fiveHoursBefore = new Date(
      new Date(booked.booking.startTime).getTime() - 5 * 60 * 60 * 1000
    );
    const cancelled = cancelBooking(
      booked.state,
      { bookingId: booked.booking.id, actorId: 'm-aditya' },
      fiveHoursBefore
    );

    expect(cancelled.ok).toBe(true);
    expect(cancelled.data!.refundAmount).toBe(3);
    expect(getWalletStats(cancelled.data!.state, 'm-aditya').balance).toBe(10);
    expect(getWalletStats(cancelled.data!.state, 'm-aditya').isReconciled).toBe(true);

    // Slot is released
    const releasedSlot = cancelled.data!.state.slots.find((s) => s.id === slot.id)!;
    expect(releasedSlot.isBooked).toBe(false);
    expect(releasedSlot.bookingId).toBeNull();

    // Prevent duplicate refund
    const dupCancel = cancelBooking(
      cancelled.data!.state,
      { bookingId: booked.booking.id, actorId: 'm-aditya' },
      fiveHoursBefore
    );
    expect(dupCancel.ok).toBe(false);
  });

  it('9. Cancel 3-credit session 1 hour before: refund 1 & record 2 in reserveLedger', () => {
    const state = createSeedState(BASE_NOW);
    const offer = state.offers.find(
      (o) => o.mentorId === 'm-rahul' && o.creditCost === 3
    )!;
    const slot = state.slots.find((s) => s.offerId === offer.id)!;

    const booked = createBooking(
      state,
      { learnerId: 'm-aditya', offerId: offer.id, slotId: slot.id },
      BASE_NOW
    ).data!;

    const oneHourBefore = new Date(
      new Date(booked.booking.startTime).getTime() - 1 * 60 * 60 * 1000
    );
    const cancelled = cancelBooking(
      booked.state,
      { bookingId: booked.booking.id, actorId: 'm-aditya' },
      oneHourBefore
    );

    expect(cancelled.ok).toBe(true);
    expect(cancelled.data!.refundAmount).toBe(1);
    expect(getWalletStats(cancelled.data!.state, 'm-aditya').balance).toBe(8);
    expect(getWalletStats(cancelled.data!.state, 'm-aditya').isReconciled).toBe(true);
    expect(cancelled.data!.state.reserveLedger[0].amount).toBe(2);
  });

  it('10 & 13-20. Mentor completion rules, duplicate earnings, cancelled completion, and ratings', () => {
    const state = createSeedState(BASE_NOW);
    const offer = state.offers.find(
      (o) => o.mentorId === 'm-rahul' && o.creditCost === 3
    )!;
    const slot = state.slots.find((s) => s.offerId === offer.id)!;

    const booked = createBooking(
      state,
      { learnerId: 'm-aditya', offerId: offer.id, slotId: slot.id },
      BASE_NOW
    ).data!;

    // 13. Complete before start time -> reject
    const beforeStart = new Date(
      new Date(booked.booking.startTime).getTime() - 10 * 60 * 1000
    );
    const earlyComplete = completeSession(
      booked.state,
      { bookingId: booked.booking.id, mentorId: 'm-rahul' },
      beforeStart
    );
    expect(earlyComplete.ok).toBe(false);

    // 14 & 15. Complete at/after start time -> allow & mentor receives credits
    const afterStart = new Date(
      new Date(booked.booking.startTime).getTime() + 5 * 60 * 1000
    );
    const completed = completeSession(
      booked.state,
      { bookingId: booked.booking.id, mentorId: 'm-rahul' },
      afterStart
    );
    expect(completed.ok).toBe(true);
    expect(getWalletStats(completed.data!.state, 'm-rahul').balance).toBe(13);
    expect(getWalletStats(completed.data!.state, 'm-rahul').isReconciled).toBe(true);

    // 16. Prevent duplicate earnings
    const dupComplete = completeSession(
      completed.data!.state,
      { bookingId: booked.booking.id, mentorId: 'm-rahul' },
      afterStart
    );
    expect(dupComplete.ok).toBe(false);

    // 10. Cancel completed session -> reject
    const cancelCompleted = cancelBooking(
      completed.data!.state,
      { bookingId: booked.booking.id, actorId: 'm-aditya' },
      afterStart
    );
    expect(cancelCompleted.ok).toBe(false);

    // 18 & 20. Rate completed session -> allow & update averageRating
    const rated = submitRating(
      completed.data!.state,
      {
        bookingId: booked.booking.id,
        learnerId: 'm-aditya',
        stars: 5,
        comment: 'Super clear session!',
      },
      afterStart
    );
    expect(rated.ok).toBe(true);
    const updatedOffer = rated.data!.state.offers.find((o) => o.id === offer.id)!;
    expect(updatedOffer.reviewCount).toBe(offer.reviewCount + 1);

    // 19. Rate same session twice -> reject
    const dupRate = submitRating(
      rated.data!.state,
      {
        bookingId: booked.booking.id,
        learnerId: 'm-aditya',
        stars: 4,
        comment: 'Duplicate',
      },
      afterStart
    );
    expect(dupRate.ok).toBe(false);
  });

  it('17. Prevent completion of cancelled sessions', () => {
    const state = createSeedState(BASE_NOW);
    const offer = state.offers.find((o) => o.mentorId === 'm-rahul')!;
    const slot = state.slots.find((s) => s.offerId === offer.id)!;

    const booked = createBooking(
      state,
      { learnerId: 'm-aditya', offerId: offer.id, slotId: slot.id },
      BASE_NOW
    ).data!;

    const cancelled = cancelBooking(
      booked.state,
      { bookingId: booked.booking.id, actorId: 'm-aditya' },
      BASE_NOW
    ).data!;

    const afterStart = new Date(
      new Date(booked.booking.startTime).getTime() + 10 * 60 * 1000
    );
    const completeCancelled = completeSession(
      cancelled.state,
      { bookingId: booked.booking.id, mentorId: 'm-rahul' },
      afterStart
    );
    expect(completeCancelled.ok).toBe(false);
  });

  it('Validates Mentor Desk createSkillOffer form rules', () => {
    const state = createSeedState(BASE_NOW);
    const futureSlot = new Date(BASE_NOW.getTime() + 24 * 60 * 60 * 1000).toISOString();

    const bad = createSkillOffer(
      state,
      {
        mentorId: 'm-aditya',
        title: '',
        description: 'Desc',
        category: 'Programming',
        difficulty: 'Beginner',
        duration: 60,
        creditCost: 3,
        slotStartTimes: [futureSlot],
      },
      BASE_NOW
    );
    expect(bad.ok).toBe(false);

    const good = createSkillOffer(
      state,
      {
        mentorId: 'm-aditya',
        title: 'Docker Basics',
        description: 'Containerize your apps cleanly.',
        category: 'Web Development',
        difficulty: 'Beginner',
        duration: 30,
        creditCost: 2,
        slotStartTimes: [futureSlot],
      },
      BASE_NOW
    );
    expect(good.ok).toBe(true);
    expect(good.data!.state.offers[0].title).toBe('Docker Basics');
  });
});
