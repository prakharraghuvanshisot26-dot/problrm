import React, { useMemo, useState } from 'react';
import { CalendarCheck, Clock, Coins, Star, XCircle } from 'lucide-react';
import { cn, formatDateShort, formatTimeShort } from '@/lib/utils';
import { calculateCancellationRefund } from '@/services/sessionService';
import { useSkillSwapStore } from '@/store/useSkillSwapStore';
import type { Booking, BookingStatus } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { useToast } from '@/components/ui/Toast';

type TabFilter = 'All' | 'Upcoming' | 'Completed' | 'Cancelled';

export const SessionsPage: React.FC = () => {
  const {
    bookings,
    members,
    ratings,
    currentMemberId,
    cancelSession,
    rateSession,
    setActiveView,
  } = useSkillSwapStore();
  const { toast } = useToast();

  const [tab, setTab] = useState<TabFilter>('All');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [rateTarget, setRateTarget] = useState<Booking | null>(null);
  const [stars, setStars] = useState<number>(5);
  const [comment, setComment] = useState<string>('');

  const myLearnerBookings = useMemo(() => {
    return bookings
      .filter((b) => b.learnerId === currentMemberId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [bookings, currentMemberId]);

  const filteredBookings = useMemo(() => {
    if (tab === 'All') return myLearnerBookings;
    const statusMap: Record<Exclude<TabFilter, 'All'>, BookingStatus> = {
      Upcoming: 'Booked',
      Completed: 'Completed',
      Cancelled: 'Cancelled',
    };
    return myLearnerBookings.filter((b) => b.status === statusMap[tab]);
  }, [myLearnerBookings, tab]);

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const res = cancelSession(cancelTarget.id);
    if (!res.ok || !res.data) {
      toast({
        title: 'Cancellation Failed',
        message: res.error,
        type: 'error',
      });
      return;
    }
    toast({
      title: 'Session Cancelled',
      message: `Booking ${cancelTarget.id} cancelled. Refunded ${res.data.refundAmount} credit(s).`,
      type: 'success',
    });
    setCancelTarget(null);
  };

  const handleSubmitRating = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rateTarget) return;
    const res = rateSession(rateTarget.id, stars, comment);
    if (!res.ok) {
      toast({
        title: 'Rating Error',
        message: res.error,
        type: 'error',
      });
      return;
    }
    toast({
      title: 'Review Submitted',
      message: `Rated "${rateTarget.skillTitle}" ${stars}★.`,
      type: 'success',
    });
    setRateTarget(null);
    setComment('');
    setStars(5);
  };

  const statusBadge = (status: BookingStatus) => {
    if (status === 'Booked') return <Badge variant="blue">Booked</Badge>;
    if (status === 'Completed') return <Badge variant="green">Completed</Badge>;
    return <Badge variant="red">Cancelled</Badge>;
  };

  const previewRefund = cancelTarget
    ? calculateCancellationRefund(cancelTarget.credits, cancelTarget.startTime, new Date())
    : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Sessions"
        description="Manage upcoming bookings, cancellations, and post-session reviews."
        actions={
          <span className="text-xs text-slate-400 tabular-nums">
            {filteredBookings.length} session{filteredBookings.length === 1 ? '' : 's'}
          </span>
        }
      />

      {/* Segmented Tabs */}
      <div className="inline-flex p-1 rounded-lg bg-[#10172A] border border-slate-800">
        {(['All', 'Upcoming', 'Completed', 'Cancelled'] as TabFilter[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer',
              tab === t
                ? 'bg-[#4F8CFF] text-white'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Sessions List */}
      {filteredBookings.length === 0 ? (
        <Card className="p-12 text-center">
          <CalendarCheck className="w-8 h-8 text-slate-600 mx-auto mb-2.5" />
          <h3 className="text-sm font-semibold text-white">
            No {tab !== 'All' ? tab.toLowerCase() : ''} sessions
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Book a skill in the Marketplace to track upcoming sessions and leave reviews.
          </p>
          <Button size="sm" className="mt-4" onClick={() => setActiveView('marketplace')}>
            Browse Marketplace
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((b) => {
            const mentor = members.find((m) => m.id === b.mentorId);
            const existingRating = ratings.find((r) => r.bookingId === b.id);

            return (
              <Card key={b.id} className="p-4 sm:p-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {statusBadge(b.status)}
                      <span className="font-mono text-[11px] text-slate-400">{b.id}</span>
                      {b.status === 'Cancelled' && typeof b.refundAmount === 'number' && (
                        <Badge variant="amber">Refunded {b.refundAmount} cr</Badge>
                      )}
                    </div>

                    <h3 className="font-semibold text-sm text-white">{b.skillTitle}</h3>

                    <div className="flex flex-wrap items-center gap-3.5 text-xs text-slate-400">
                      <span>
                        Mentor: <strong className="text-slate-200 font-medium">{mentor?.name ?? 'Peer'}</strong>
                      </span>
                      <span>
                        {formatDateShort(b.startTime)} • {formatTimeShort(b.startTime)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {b.duration}m
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#22D3EE] font-semibold tabular-nums">
                        <Coins className="w-3.5 h-3.5" />
                        {b.credits} cr
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {b.status === 'Booked' && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setCancelTarget(b)}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel Session
                      </Button>
                    )}

                    {b.status === 'Completed' && !existingRating && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setRateTarget(b);
                          setStars(5);
                          setComment('');
                        }}
                      >
                        <Star className="w-3.5 h-3.5" />
                        Rate Mentor
                      </Button>
                    )}

                    {b.status === 'Completed' && existingRating && (
                      <Badge variant="amber">Rated {existingRating.stars}★</Badge>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Booked Session"
        subtitle={cancelTarget ? `Booking ${cancelTarget.id}` : ''}
        maxWidth="max-w-md"
      >
        {cancelTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              Cancel <strong className="text-white">{cancelTarget.skillTitle}</strong> and release the slot?
            </p>
            <div className="p-3.5 rounded-lg bg-[#080B16] border border-slate-800 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Original Credits Paid</span>
                <span className="text-white font-semibold tabular-nums">
                  {cancelTarget.credits} cr
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Calculated Refund</span>
                <span className="text-emerald-400 font-semibold tabular-nums">
                  {previewRefund} cr
                </span>
              </div>
              <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-800">
                100% refund if cancelled 2+ hours before start; 50% (rounded down) under 2 hours.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setCancelTarget(null)}>
                Keep Session
              </Button>
              <Button variant="danger" onClick={handleConfirmCancel}>
                Confirm Cancellation
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Rating Modal */}
      <Modal
        open={Boolean(rateTarget)}
        onClose={() => setRateTarget(null)}
        title="Rate Completed Session"
        subtitle={rateTarget ? rateTarget.skillTitle : ''}
        maxWidth="max-w-md"
      >
        {rateTarget && (
          <form onSubmit={handleSubmitRating} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Star Rating (1–5)
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setStars(n)}
                    className="p-2 rounded-lg bg-[#080B16] border border-slate-800 hover:border-amber-400/50 cursor-pointer transition-colors"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        n <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Review Comment (Optional)
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share what you learned..."
                className="w-full px-3 py-2 rounded-lg bg-[#080B16] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#4F8CFF]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setRateTarget(null)}>
                Cancel
              </Button>
              <Button type="submit">Submit Rating</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
