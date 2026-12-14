import type { Booking, ServiceResult, SkillSwapState } from '@/types';
import { recordCancellationRefund, recordMentorEarning } from './walletService';

export function calculateCancellationRefund(
  credits: number,
  startTimeIso: string,
  now: Date
): number {
  const startMs = new Date(startTimeIso).getTime();
  const hoursUntilStart = (startMs - now.getTime()) / (1000 * 60 * 60);
  if (hoursUntilStart >= 2) {
    return credits;
  }
  return Math.floor(credits * 0.5);
}

export function cancelBooking(
  state: SkillSwapState,
  params: {
    bookingId: string;
    actorId: string;
  },
  now: Date = new Date()
): ServiceResult<{ state: SkillSwapState; booking: Booking; refundAmount: number }> {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== params.actorId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.' };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Cannot cancel a session that is already ${booking.status}.`,
    };
  }

  const refundAmount = calculateCancellationRefund(
    booking.credits,
    booking.startTime,
    now
  );

  const updatedBooking: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: now.toISOString(),
    refundAmount,
  };

  let nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    slots: state.slots.map((s) =>
      s.id === booking.slotId ? { ...s, isBooked: false, bookingId: null } : s
    ),
    notifications: [
      {
        id: `notif-${booking.id}-cancel`,
        memberId: booking.mentorId,
        title: 'Session Cancelled',
        message: `Booking ${booking.id} for "${booking.skillTitle}" was cancelled.`,
        type: 'cancellation',
        read: false,
        createdAt: now.toISOString(),
      },
      ...state.notifications,
    ],
  };

  nextState = recordCancellationRefund(nextState, {
    learnerId: booking.learnerId,
    originalCredits: booking.credits,
    refundAmount,
    bookingId: booking.id,
    skillTitle: booking.skillTitle,
    now,
  });

  return {
    ok: true,
    data: { state: nextState, booking: updatedBooking, refundAmount },
  };
}

export function completeSession(
  state: SkillSwapState,
  params: {
    bookingId: string;
    mentorId: string;
  },
  now: Date = new Date()
): ServiceResult<{ state: SkillSwapState; booking: Booking }> {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.mentorId !== params.mentorId) {
    return { ok: false, error: 'Only the mentor who owns this offer can complete the session.' };
  }

  if (booking.status === 'Completed') {
    return { ok: false, error: 'This session has already been completed.' };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cancelled sessions cannot be marked as completed.' };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (now.getTime() < startMs) {
    return {
      ok: false,
      error: 'Cannot complete a session before its scheduled start time.',
    };
  }

  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: now.toISOString(),
  };

  let nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    notifications: [
      {
        id: `notif-${booking.id}-complete`,
        memberId: booking.learnerId,
        title: 'Session Completed',
        message: `"${booking.skillTitle}" (${booking.id}) is complete. You can now rate your mentor!`,
        type: 'completion',
        read: false,
        createdAt: now.toISOString(),
      },
      ...state.notifications,
    ],
  };

  nextState = recordMentorEarning(nextState, {
    mentorId: booking.mentorId,
    amount: booking.credits,
    bookingId: booking.id,
    skillTitle: booking.skillTitle,
    now,
  });

  return { ok: true, data: { state: nextState, booking: updatedBooking } };
}
