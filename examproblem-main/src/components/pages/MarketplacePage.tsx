import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  FilterX,
  Search,
  Star,
} from 'lucide-react';
import { SKILL_CATEGORIES } from '@/data/seedData';
import { cn, formatDateShort, formatTimeShort } from '@/lib/utils';
import {
  filterAndSortOffers,
  getEnrichedOffers,
  type EnrichedOffer,
  type MarketplaceFilters,
} from '@/services/marketplaceService';
import { useSkillSwapStore } from '@/store/useSkillSwapStore';
import type { Booking, DifficultyLevel, SkillCategory } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { useToast } from '@/components/ui/Toast';

const DEFAULT_FILTERS: MarketplaceFilters = {
  search: '',
  category: 'All',
  difficulty: 'All',
  sortBy: 'rating-desc',
};

export const MarketplacePage: React.FC = () => {
  const state = useSkillSwapStore();
  const { currentMemberId, members, ratings, bookSession } = state;
  const { toast } = useToast();

  const [filters, setFilters] = useState<MarketplaceFilters>(DEFAULT_FILTERS);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const currentMember = members.find((m) => m.id === currentMemberId) ?? members[0];
  const enrichedOffers = useMemo(() => getEnrichedOffers(state), [state]);
  const filteredOffers = useMemo(
    () => filterAndSortOffers(enrichedOffers, filters),
    [enrichedOffers, filters]
  );

  const selectedOffer: EnrichedOffer | undefined = enrichedOffers.find(
    (o) => o.id === selectedOfferId
  );
  const selectedSlot = selectedOffer?.availableSlots.find((s) => s.id === selectedSlotId);
  const offerReviews = ratings.filter((r) => r.offerId === selectedOfferId);

  const handleOpenOffer = (offer: EnrichedOffer) => {
    setSelectedOfferId(offer.id);
    setSelectedSlotId(offer.availableSlots[0]?.id ?? null);
    setBookingError(null);
    setConfirmedBooking(null);
  };

  const handleConfirmBooking = () => {
    if (!selectedOffer || !selectedSlotId) return;
    setBookingError(null);
    const res = bookSession(selectedOffer.id, selectedSlotId);
    if (!res.ok || !res.data) {
      setBookingError(res.error ?? 'Unable to complete booking.');
      toast({
        title: 'Booking Rejected',
        message: res.error,
        type: 'error',
      });
      return;
    }
    setConfirmedBooking(res.data);
    toast({
      title: 'Session Booked',
      message: `Booking ${res.data.id} confirmed for ${res.data.credits} credits.`,
      type: 'success',
    });
  };

  const hasActiveFilters =
    filters.search !== '' ||
    filters.category !== 'All' ||
    filters.difficulty !== 'All' ||
    filters.sortBy !== 'rating-desc';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Skill Marketplace"
        description="Discover 1-on-1 peer mentoring sessions across 13 student categories."
        actions={
          <span className="text-xs text-slate-400 tabular-nums">
            <strong className="text-white">{filteredOffers.length}</strong> of{' '}
            {enrichedOffers.length} offers
          </span>
        }
      />

      {/* Search & Controls */}
      <Card className="p-4 space-y-3.5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="Search by skill title or mentor name..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#080B16] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#4F8CFF]"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by difficulty"
              value={filters.difficulty}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  difficulty: e.target.value as DifficultyLevel | 'All',
                }))
              }
              className="w-full h-9 px-3 rounded-lg bg-[#080B16] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-[#4F8CFF]"
            >
              <option value="All">All Difficulty Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Sort offers"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  sortBy: e.target.value as MarketplaceFilters['sortBy'],
                }))
              }
              className="w-full h-9 px-3 rounded-lg bg-[#080B16] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-[#4F8CFF]"
            >
              <option value="rating-desc">Sort: Highest Rating</option>
              <option value="credits-asc">Sort: Credits (Low → High)</option>
              <option value="credits-desc">Sort: Credits (High → Low)</option>
            </select>
          </div>

          <div className="lg:col-span-1 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              disabled={!hasActiveFilters}
              onClick={() => setFilters(DEFAULT_FILTERS)}
              title="Clear filters"
              className="w-full lg:w-auto"
            >
              <FilterX className="w-3.5 h-3.5" />
              <span className="lg:hidden">Clear</span>
            </Button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['All', ...SKILL_CATEGORIES] as Array<SkillCategory | 'All'>).map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilters((f) => ({ ...f, category: cat }))}
                className={cn(
                  'px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer border',
                  active
                    ? 'bg-[#4F8CFF]/15 text-[#82AEFF] border-[#4F8CFF]/35'
                    : 'bg-[#080B16] text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Offer Grid */}
      {filteredOffers.length === 0 ? (
        <Card className="p-12 text-center">
          <Search className="w-8 h-8 text-slate-600 mx-auto mb-3" />
          <h3 className="font-semibold text-sm text-white">No matching skills found</h3>
          <p className="text-xs text-slate-400 mt-1">
            Try clearing your search query or switching category filters.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => setFilters(DEFAULT_FILTERS)}
          >
            Clear Filters
          </Button>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOffers.map((offer) => {
            const isOwnOffer = offer.mentorId === currentMember.id;
            return (
              <Card
                key={offer.id}
                hoverable
                onClick={() => handleOpenOffer(offer)}
                className="p-5 flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="blue">{offer.category}</Badge>
                    {offer.isFullyBooked ? (
                      <Badge variant="red">Fully Booked</Badge>
                    ) : (
                      <span className="text-[11px] font-medium text-emerald-400 tabular-nums">
                        {offer.availableSlotCount} open
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-semibold text-sm text-white leading-snug">
                      {offer.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-[#0B101D] border border-slate-700 flex items-center justify-center text-[10px] font-semibold text-slate-200 shrink-0">
                        {offer.mentorAvatar}
                      </span>
                      <span className="text-slate-200 font-medium truncate">
                        {offer.mentorName}
                      </span>
                      {isOwnOffer && (
                        <Badge variant="violet">You</Badge>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-amber-300 tabular-nums shrink-0">
                      <Star className="w-3 h-3 fill-amber-300" />
                      {offer.averageRating > 0 ? offer.averageRating : 'New'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span>{offer.difficulty}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {offer.duration}m
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#22D3EE] tabular-nums">
                      <Coins className="w-3.5 h-3.5" />
                      {offer.creditCost} cr
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Skill Details & Booking Modal */}
      <Modal
        open={Boolean(selectedOffer)}
        onClose={() => setSelectedOfferId(null)}
        title={confirmedBooking ? 'Booking Confirmed' : selectedOffer?.title ?? ''}
        subtitle={
          confirmedBooking
            ? 'Credits reserved in escrow and slot locked.'
            : `${selectedOffer?.category} • ${selectedOffer?.difficulty} • ${selectedOffer?.duration} mins`
        }
      >
        {selectedOffer && confirmedBooking ? (
          <div className="space-y-5">
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="text-sm font-medium text-white">Session confirmed</p>
                <p className="text-xs text-slate-300">
                  Booking ID:{' '}
                  <span className="font-mono font-semibold text-emerald-300">
                    {confirmedBooking.id}
                  </span>
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#080B16] border border-slate-800">
                <p className="text-slate-400">Skill</p>
                <p className="font-medium text-white mt-0.5">{confirmedBooking.skillTitle}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#080B16] border border-slate-800">
                <p className="text-slate-400">Mentor</p>
                <p className="font-medium text-white mt-0.5">{selectedOffer.mentorName}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#080B16] border border-slate-800">
                <p className="text-slate-400">Date & Time</p>
                <p className="font-medium text-white mt-0.5">
                  {formatDateShort(confirmedBooking.startTime)} at{' '}
                  {formatTimeShort(confirmedBooking.startTime)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#080B16] border border-slate-800">
                <p className="text-slate-400">Credits Spent</p>
                <p className="font-medium text-white mt-0.5 tabular-nums">
                  {confirmedBooking.credits} credits ({confirmedBooking.duration} mins)
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#131C31] border border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-300">Updated Wallet Balance</span>
              <span className="font-semibold text-base text-[#22D3EE] tabular-nums">
                {currentMember.balance} Credits
              </span>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelectedOfferId(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  setSelectedOfferId(null);
                  state.setActiveView('sessions');
                }}
              >
                View in My Sessions
              </Button>
            </div>
          </div>
        ) : selectedOffer ? (
          <div className="space-y-5">
            {/* Mentor Bar */}
            <div className="flex items-center justify-between gap-4 p-3.5 rounded-lg bg-[#080B16] border border-slate-800">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-[#4F8CFF]/15 border border-[#4F8CFF]/30 text-[#82AEFF] flex items-center justify-center font-semibold text-xs">
                  {selectedOffer.mentorAvatar}
                </span>
                <div>
                  <p className="font-medium text-sm text-white">{selectedOffer.mentorName}</p>
                  <p className="text-xs text-slate-400">{selectedOffer.mentorRole}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-300" />
                  {selectedOffer.averageRating > 0 ? selectedOffer.averageRating : 'New'}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {selectedOffer.reviewCount} reviews
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{selectedOffer.description}</p>

            {/* Slot Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Select Time Slot (Next 7 Days)
                </h4>
                <span className="text-xs font-semibold text-[#22D3EE] tabular-nums">
                  {selectedOffer.creditCost} credits
                </span>
              </div>

              {selectedOffer.isFullyBooked ? (
                <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300">
                  This offer is currently Fully Booked.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2">
                  {selectedOffer.availableSlots.map((slot) => {
                    const active = selectedSlotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          setBookingError(null);
                        }}
                        className={cn(
                          'p-3 rounded-lg border text-left transition-colors cursor-pointer',
                          active
                            ? 'bg-[#4F8CFF]/15 border-[#4F8CFF] text-white'
                            : 'bg-[#080B16] border-slate-800 text-slate-300 hover:border-slate-700'
                        )}
                      >
                        <div className="flex items-center gap-2 text-xs font-medium">
                          <Calendar className="w-3.5 h-3.5 text-[#4F8CFF]" />
                          {formatDateShort(slot.startTime)}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
                          {formatTimeShort(slot.startTime)} – {formatTimeShort(slot.endTime)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Balance Preview */}
            {selectedSlot && selectedOffer.mentorId !== currentMember.id && (
              <div className="p-3.5 rounded-lg bg-[#131C31] border border-slate-800 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Selected Slot</span>
                  <span className="text-white font-medium">
                    {formatDateShort(selectedSlot.startTime)} at{' '}
                    {formatTimeShort(selectedSlot.startTime)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Current Balance</span>
                  <span className="text-white font-medium tabular-nums">
                    {currentMember.balance} cr
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-slate-800">
                  <span className="text-slate-400">Remaining After Booking</span>
                  <span
                    className={cn(
                      'font-semibold tabular-nums',
                      currentMember.balance - selectedOffer.creditCost >= 0
                        ? 'text-[#22D3EE]'
                        : 'text-rose-400'
                    )}
                  >
                    {currentMember.balance - selectedOffer.creditCost} cr
                  </span>
                </div>
              </div>
            )}

            {selectedOffer.mentorId === currentMember.id && (
              <div className="p-3 rounded-lg bg-[#8B5CF6]/10 border border-[#8B5CF6]/25 text-xs text-[#C4B5FD]">
                You are the mentor for this skill offer. Members cannot book their own offers.
              </div>
            )}

            {bookingError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-start gap-2 text-xs text-rose-200">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{bookingError}</span>
              </div>
            )}

            {offerReviews.length > 0 && (
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <h4 className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Learner Reviews
                </h4>
                {offerReviews.slice(0, 3).map((r) => {
                  const reviewer = members.find((m) => m.id === r.learnerId);
                  return (
                    <div
                      key={r.id}
                      className="p-3 rounded-lg bg-[#080B16] border border-slate-800 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-white">{reviewer?.name}</span>
                        <span className="text-amber-300">{'★'.repeat(r.stars)}</span>
                      </div>
                      {r.comment && <p className="text-slate-400 mt-1">{r.comment}</p>}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setSelectedOfferId(null)}>
                Cancel
              </Button>
              <Button
                disabled={
                  selectedOffer.isFullyBooked ||
                  selectedOffer.mentorId === currentMember.id ||
                  !selectedSlotId
                }
                onClick={handleConfirmBooking}
              >
                Confirm Booking ({selectedOffer.creditCost} cr)
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};
