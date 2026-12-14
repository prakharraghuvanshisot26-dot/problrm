import type {
  DifficultyLevel,
  ServiceResult,
  SessionDuration,
  SkillCategory,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '@/types';

export interface MarketplaceFilters {
  search: string;
  category: SkillCategory | 'All';
  difficulty: DifficultyLevel | 'All';
  sortBy: 'rating-desc' | 'credits-asc' | 'credits-desc';
}

export interface EnrichedOffer extends SkillOffer {
  mentorName: string;
  mentorAvatar: string;
  mentorRole: string;
  availableSlotCount: number;
  isFullyBooked: boolean;
  availableSlots: TimeSlot[];
}

export function getEnrichedOffers(
  state: SkillSwapState,
  now: Date = new Date()
): EnrichedOffer[] {
  const nowMs = now.getTime();
  const memberMap = new Map(state.members.map((m) => [m.id, m]));

  return state.offers.map((offer) => {
    const mentor = memberMap.get(offer.mentorId);
    const availableSlots = state.slots
      .filter(
        (s) =>
          s.offerId === offer.id &&
          !s.isBooked &&
          new Date(s.startTime).getTime() > nowMs
      )
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    return {
      ...offer,
      mentorName: mentor?.name ?? 'Unknown Mentor',
      mentorAvatar: mentor?.avatar ?? '??',
      mentorRole: mentor?.role ?? 'Peer Mentor',
      availableSlotCount: availableSlots.length,
      isFullyBooked: availableSlots.length === 0,
      availableSlots,
    };
  });
}

export function filterAndSortOffers(
  enrichedOffers: EnrichedOffer[],
  filters: MarketplaceFilters
): EnrichedOffer[] {
  const q = filters.search.trim().toLowerCase();

  const filtered = enrichedOffers.filter((offer) => {
    if (q) {
      const matchesTitle = offer.title.toLowerCase().includes(q);
      const matchesMentor = offer.mentorName.toLowerCase().includes(q);
      const matchesDesc = offer.description.toLowerCase().includes(q);
      if (!matchesTitle && !matchesMentor && !matchesDesc) return false;
    }

    if (filters.category !== 'All' && offer.category !== filters.category) {
      return false;
    }

    if (filters.difficulty !== 'All' && offer.difficulty !== filters.difficulty) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'credits-asc') {
      return a.creditCost - b.creditCost || b.averageRating - a.averageRating;
    }
    if (filters.sortBy === 'credits-desc') {
      return b.creditCost - a.creditCost || b.averageRating - a.averageRating;
    }
    return b.averageRating - a.averageRating || b.reviewCount - a.reviewCount;
  });
}

export interface CreateOfferInput {
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory | '';
  difficulty: DifficultyLevel;
  duration: SessionDuration;
  creditCost: number;
  slotStartTimes: string[];
}

export function createSkillOffer(
  state: SkillSwapState,
  input: CreateOfferInput,
  now: Date = new Date()
): ServiceResult<{ state: SkillSwapState; offer: SkillOffer }> {
  const title = input.title.trim();
  const description = input.description.trim();

  if (!title) {
    return { ok: false, error: 'Skill title is required.' };
  }
  if (!description) {
    return { ok: false, error: 'Skill description is required.' };
  }
  if (!input.category) {
    return { ok: false, error: 'Category is required.' };
  }
  if (input.duration !== 30 && input.duration !== 60) {
    return { ok: false, error: 'Duration must be either 30 or 60 minutes.' };
  }
  if (!Number.isInteger(input.creditCost) || input.creditCost < 1 || input.creditCost > 5) {
    return { ok: false, error: 'Credit cost must be a whole number between 1 and 5.' };
  }

  const validSlots = input.slotStartTimes
    .map((s) => new Date(s))
    .filter((d) => !Number.isNaN(d.getTime()) && d.getTime() > now.getTime());

  if (validSlots.length === 0) {
    return { ok: false, error: 'At least one valid future time slot is required.' };
  }

  const offerId = `offer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newOffer: SkillOffer = {
    id: offerId,
    title,
    description,
    mentorId: input.mentorId,
    category: input.category,
    difficulty: input.difficulty,
    duration: input.duration,
    creditCost: input.creditCost,
    averageRating: 0,
    reviewCount: 0,
    baseRatingSum: 0,
    baseReviewCount: 0,
    createdAt: now.toISOString(),
  };

  const newSlots: TimeSlot[] = validSlots.map((start, idx) => {
    const end = new Date(start.getTime() + input.duration * 60 * 1000);
    return {
      id: `slot-${offerId}-${idx + 1}`,
      offerId,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      isBooked: false,
      bookingId: null,
    };
  });

  return {
    ok: true,
    data: {
      state: {
        ...state,
        offers: [newOffer, ...state.offers],
        slots: [...state.slots, ...newSlots],
      },
      offer: newOffer,
    },
  };
}
