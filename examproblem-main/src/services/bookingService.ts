import type { Booking, ServiceResult, SkillSwapState } from '@/types';
import { recordBookingDebit } from './walletService';

export function generateBookingId(seq: number, year: number): string {
  return `SS-${year}-${String(seq).padStart(5, '0')}`;
}

export function createBooking(
  state: SkillSwapState,
  params: {
    learnerId: string;
    offerId: string;
    slotId: string;
  },
  now: Date = new Date()
): ServiceResult<{ state: SkillSwapState; booking: Booking }> {
  const learner = state.members.find((m) => m.id === params.learnerId);
  if (!learner) {
    return { ok: false, error: 'Learner account not found.' };
  }

  const offer = state.offers.find((o) => o.id === params.offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.' };
  }

  const slot = state.slots.find(
    (s) => s.id === params.slotId && s.offerId === params.offerId
  );
  if (!slot) {
    return { ok: false, error: 'Selected time slot was not found for this skill.' };
  }

  // Validation 1: Cannot book own offer
  if (offer.mentorId === learner.id) {
    return { ok: false, error: 'You cannot book your own skill offer.' };
  }

  // Validation 2: Slot already occupied
  if (slot.isBooked || slot.bookingId !== null) {
    return { ok: false, error: 'This time slot is already booked by another learner.' };
  }

  // Validation 3: Slot in the past
  const slotStartMs = new Date(slot.startTime).getTime();
  const slotEndMs = new Date(slot.endTime).getTime();
  if (slotStartMs <= now.getTime()) {
    return { ok: false, error: 'Cannot book a time slot that is in the past.' };
  }

  // Validation 4: Insufficient credits
  if (learner.balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits. This session costs ${offer.creditCost} credits, but you have ${learner.balance}.`,
    };
  }

  // Validation 5: Max 3 active bookings per learner
  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learner.id && b.status === 'Booked'
  );
  if (activeLearnerBookings.length >= 3) {
    return {
      ok: false,
      error: 'Maximum of 3 active bookings reached. Complete or cancel an existing session first.',
    };
  }

  // Validation 6: Overlapping session check for learner (as learner or mentor)
  const activeUserSessions = state.bookings.filter(
    (b) =>
      b.status === 'Booked' &&
      (b.learnerId === learner.id || b.mentorId === learner.id)
  );
  const overlapping = activeUserSessions.find((b) => {
    const bStart = new Date(b.startTime).getTime();
    const bEnd = new Date(b.endTime).getTime();
    return slotStartMs < bEnd && slotEndMs > bStart;
  });
  if (overlapping) {
    return {
      ok: false,
      error: `This slot overlaps with your existing session "${overlapping.skillTitle}" (${overlapping.id}).`,
    };
  }

  // All validations passed — generate unique booking ID
  let seq = state.nextBookingSeq;
  let bookingId = generateBookingId(seq, now.getFullYear());
  const existingIds = new Set(state.bookings.map((b) => b.id));
  while (existingIds.has(bookingId)) {
    seq += 1;
    bookingId = generateBookingId(seq, now.getFullYear());
  }

  const booking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: learner.id,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: offer.duration,
    credits: offer.creditCost,
    status: 'Booked',
    createdAt: now.toISOString(),
  };

  let nextState: SkillSwapState = {
    ...state,
    nextBookingSeq: seq + 1,
    slots: state.slots.map((s) =>
      s.id === slot.id ? { ...s, isBooked: true, bookingId: booking.id } : s
    ),
    bookings: [booking, ...state.bookings],
    notifications: [
      {
        id: `notif-${booking.id}-mentor`,
        memberId: offer.mentorId,
        title: 'New Session Booked',
        message: `${learner.name} booked "${offer.title}" (${booking.id}).`,
        type: 'booking',
        read: false,
        createdAt: now.toISOString(),
      },
      ...state.notifications,
    ],
  };

  nextState = recordBookingDebit(nextState, {
    learnerId: learner.id,
    amount: offer.creditCost,
    bookingId: booking.id,
    skillTitle: offer.title,
    now,
  });

  return { ok: true, data: { state: nextState, booking } };
}
