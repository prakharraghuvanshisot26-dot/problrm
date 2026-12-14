import { create } from 'zustand';
import { createBooking } from '@/services/bookingService';
import { createSkillOffer, type CreateOfferInput } from '@/services/marketplaceService';
import { submitRating } from '@/services/ratingService';
import { cancelBooking, completeSession } from '@/services/sessionService';
import { loadState, resetDemoState, saveState } from '@/services/storageService';
import type { Booking, ServiceResult, SkillOffer, SkillSwapState } from '@/types';

export type AppView =
  | 'landing'
  | 'overview'
  | 'marketplace'
  | 'sessions'
  | 'wallet'
  | 'mentor'
  | 'leaderboard'
  | 'settings';

interface SkillSwapStore extends SkillSwapState {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  switchMember: (memberId: string) => void;
  bookSession: (offerId: string, slotId: string) => ServiceResult<Booking>;
  cancelSession: (bookingId: string) => ServiceResult<{ booking: Booking; refundAmount: number }>;
  completeMentorSession: (bookingId: string) => ServiceResult<Booking>;
  publishOffer: (input: Omit<CreateOfferInput, 'mentorId'>) => ServiceResult<SkillOffer>;
  rateSession: (bookingId: string, stars: number, comment: string) => ServiceResult<void>;
  markNotificationsRead: () => void;
  resetDemoData: () => void;
}

const initialState = loadState();

function extractDataState(store: SkillSwapStore): SkillSwapState {
  return {
    version: store.version,
    currentMemberId: store.currentMemberId,
    nextBookingSeq: store.nextBookingSeq,
    nextTxSeq: store.nextTxSeq,
    members: store.members,
    offers: store.offers,
    slots: store.slots,
    bookings: store.bookings,
    transactions: store.transactions,
    reserveLedger: store.reserveLedger,
    ratings: store.ratings,
    notifications: store.notifications,
  };
}

export const useSkillSwapStore = create<SkillSwapStore>((set, get) => ({
  ...initialState,
  activeView: 'landing',

  setActiveView: (view) => set({ activeView: view }),

  switchMember: (memberId) => {
    const state = extractDataState(get());
    if (!state.members.some((m) => m.id === memberId)) return;
    const nextState: SkillSwapState = { ...state, currentMemberId: memberId };
    saveState(nextState);
    set(nextState);
  },

  bookSession: (offerId, slotId) => {
    const state = extractDataState(get());
    const result = createBooking(state, {
      learnerId: state.currentMemberId,
      offerId,
      slotId,
    });
    if (!result.ok || !result.data) {
      return { ok: false, error: result.error };
    }
    saveState(result.data.state);
    set(result.data.state);
    return { ok: true, data: result.data.booking };
  },

  cancelSession: (bookingId) => {
    const state = extractDataState(get());
    const result = cancelBooking(state, {
      bookingId,
      actorId: state.currentMemberId,
    });
    if (!result.ok || !result.data) {
      return { ok: false, error: result.error };
    }
    saveState(result.data.state);
    set(result.data.state);
    return {
      ok: true,
      data: {
        booking: result.data.booking,
        refundAmount: result.data.refundAmount,
      },
    };
  },

  completeMentorSession: (bookingId) => {
    const state = extractDataState(get());
    const result = completeSession(state, {
      bookingId,
      mentorId: state.currentMemberId,
    });
    if (!result.ok || !result.data) {
      return { ok: false, error: result.error };
    }
    saveState(result.data.state);
    set(result.data.state);
    return { ok: true, data: result.data.booking };
  },

  publishOffer: (input) => {
    const state = extractDataState(get());
    const result = createSkillOffer(state, {
      ...input,
      mentorId: state.currentMemberId,
    });
    if (!result.ok || !result.data) {
      return { ok: false, error: result.error };
    }
    saveState(result.data.state);
    set(result.data.state);
    return { ok: true, data: result.data.offer };
  },

  rateSession: (bookingId, stars, comment) => {
    const state = extractDataState(get());
    const result = submitRating(state, {
      bookingId,
      learnerId: state.currentMemberId,
      stars,
      comment,
    });
    if (!result.ok || !result.data) {
      return { ok: false, error: result.error };
    }
    saveState(result.data.state);
    set(result.data.state);
    return { ok: true };
  },

  markNotificationsRead: () => {
    const state = extractDataState(get());
    const nextState: SkillSwapState = {
      ...state,
      notifications: state.notifications.map((n) =>
        n.memberId === state.currentMemberId ? { ...n, read: true } : n
      ),
    };
    saveState(nextState);
    set(nextState);
  },

  resetDemoData: () => {
    const fresh = resetDemoState();
    set(fresh);
  },
}));
