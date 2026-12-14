import type { Rating, ServiceResult, SkillSwapState } from '@/types';

export function submitRating(
  state: SkillSwapState,
  params: {
    bookingId: string;
    learnerId: string;
    stars: number;
    comment: string;
  },
  now: Date = new Date()
): ServiceResult<{ state: SkillSwapState; rating: Rating }> {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== params.learnerId) {
    return { ok: false, error: 'Only the learner who attended the session can submit a rating.' };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, error: 'Only completed sessions can be rated.' };
  }

  const alreadyRated = state.ratings.some((r) => r.bookingId === booking.id);
  if (alreadyRated) {
    return { ok: false, error: 'You have already rated this session.' };
  }

  if (!Number.isInteger(params.stars) || params.stars < 1 || params.stars > 5) {
    return { ok: false, error: 'Rating must be between 1 and 5 stars.' };
  }

  const rating: Rating = {
    id: `rat-${booking.id}`,
    bookingId: booking.id,
    offerId: booking.offerId,
    learnerId: params.learnerId,
    mentorId: booking.mentorId,
    stars: params.stars,
    comment: params.comment.trim(),
    createdAt: now.toISOString(),
  };

  const nextRatings = [rating, ...state.ratings];

  const nextOffers = state.offers.map((offer) => {
    if (offer.id !== booking.offerId) return offer;
    const userRatingsForOffer = nextRatings.filter((r) => r.offerId === offer.id);
    const totalSum =
      offer.baseRatingSum + userRatingsForOffer.reduce((sum, r) => sum + r.stars, 0);
    const totalCount = offer.baseReviewCount + userRatingsForOffer.length;
    return {
      ...offer,
      averageRating: totalCount > 0 ? Number((totalSum / totalCount).toFixed(1)) : 0,
      reviewCount: totalCount,
    };
  });

  return {
    ok: true,
    data: {
      state: {
        ...state,
        ratings: nextRatings,
        offers: nextOffers,
      },
      rating,
    },
  };
}
