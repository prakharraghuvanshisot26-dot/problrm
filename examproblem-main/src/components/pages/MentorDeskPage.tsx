import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Trash2,
} from 'lucide-react';
import { SKILL_CATEGORIES } from '@/data/seedData';
import { formatDateShort, formatTimeShort } from '@/lib/utils';
import { useSkillSwapStore } from '@/store/useSkillSwapStore';
import type { DifficultyLevel, SessionDuration, SkillCategory } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { useToast } from '@/components/ui/Toast';

function defaultFutureDateTimeLocal(hoursAhead: number): string {
  const d = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export const MentorDeskPage: React.FC = () => {
  const {
    currentMemberId,
    members,
    bookings,
    offers,
    publishOffer,
    completeMentorSession,
  } = useSkillSwapStore();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory | ''>('Programming');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(3);
  const [slotInputs, setSlotInputs] = useState<string[]>([
    defaultFutureDateTimeLocal(24),
  ]);
  const [formError, setFormError] = useState<string | null>(null);

  const mentorOffers = useMemo(
    () => offers.filter((o) => o.mentorId === currentMemberId),
    [offers, currentMemberId]
  );

  const mentorBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.mentorId === currentMemberId)
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [bookings, currentMemberId]
  );

  const handleAddSlot = () => {
    setSlotInputs((prev) => [...prev, defaultFutureDateTimeLocal(48 + prev.length * 12)]);
  };

  const handleRemoveSlot = (idx: number) => {
    setSlotInputs((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const res = publishOffer({
      title,
      description,
      category,
      difficulty,
      duration,
      creditCost,
      slotStartTimes: slotInputs,
    });

    if (!res.ok || !res.data) {
      setFormError(res.error ?? 'Failed to publish skill offer.');
      toast({
        title: 'Invalid Skill Offer',
        message: res.error,
        type: 'error',
      });
      return;
    }

    toast({
      title: 'Skill Offer Published',
      message: `"${res.data.title}" is now live in the Marketplace.`,
      type: 'success',
    });

    setTitle('');
    setDescription('');
    setSlotInputs([defaultFutureDateTimeLocal(24)]);
  };

  const handleComplete = (bookingId: string) => {
    const res = completeMentorSession(bookingId);
    if (!res.ok || !res.data) {
      toast({
        title: 'Cannot Complete Session',
        message: res.error,
        type: 'error',
      });
      return;
    }
    toast({
      title: 'Session Completed',
      message: `Earned +${res.data.credits} credits for ${res.data.id}.`,
      type: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mentor Desk"
        description="Publish skill offers, manage time slots, and complete incoming learner sessions."
      />

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Create Skill Offer Form */}
        <Card className="lg:col-span-5 p-5 sm:p-6 h-fit">
          <div className="mb-4 pb-3 border-b border-slate-800/80">
            <h3 className="text-sm font-semibold text-white">Create Skill Offer</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              List a 30 or 60-minute session for 1–5 credits.
            </p>
          </div>

          <form onSubmit={handlePublish} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Skill Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Intro to FastAPI & Docker"
                className="w-full h-9 px-3 rounded-lg bg-[#080B16] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#4F8CFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Description *
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will the learner build or master?"
                className="w-full px-3 py-2 rounded-lg bg-[#080B16] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#4F8CFF]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#080B16] border border-slate-800 text-xs text-white focus:outline-none focus:border-[#4F8CFF]"
                >
                  <option value="">Select category</option>
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#080B16] border border-slate-800 text-xs text-white focus:outline-none focus:border-[#4F8CFF]"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Duration
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value) as SessionDuration)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#080B16] border border-slate-800 text-xs text-white focus:outline-none focus:border-[#4F8CFF]"
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Credit Cost (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-lg bg-[#080B16] border border-slate-800 text-xs text-white tabular-nums focus:outline-none focus:border-[#4F8CFF]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Future Time Slots *
                </label>
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center gap-1 text-xs text-[#4F8CFF] hover:text-[#82AEFF] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Slot
                </button>
              </div>
              <div className="space-y-2">
                {slotInputs.map((val, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="datetime-local"
                      value={val}
                      onChange={(e) =>
                        setSlotInputs((prev) =>
                          prev.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                      className="flex-1 h-9 px-3 rounded-lg bg-[#080B16] border border-slate-800 text-xs text-white focus:outline-none focus:border-[#4F8CFF]"
                    />
                    {slotInputs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(idx)}
                        className="h-9 w-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-start gap-2 text-xs text-rose-200">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <Button type="submit" className="w-full">
              <CalendarPlus className="w-4 h-4" />
              Publish Skill Offer
            </Button>
          </form>
        </Card>

        {/* Incoming Bookings & Published Offers */}
        <div className="lg:col-span-7 space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Incoming Mentor Bookings</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Complete sessions at or after their scheduled start time to earn credits.
                </p>
              </div>
              <Badge variant="violet">{mentorBookings.length} total</Badge>
            </div>

            {mentorBookings.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-800 rounded-lg">
                <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-300">No learner bookings yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Bookings on your skill offers will appear here sorted by start time.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {mentorBookings.map((b) => {
                  const learner = members.find((m) => m.id === b.learnerId);
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-lg bg-[#0B101D] border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              b.status === 'Booked'
                                ? 'blue'
                                : b.status === 'Completed'
                                ? 'green'
                                : 'red'
                            }
                          >
                            {b.status}
                          </Badge>
                          <span className="font-mono text-[11px] text-slate-500">{b.id}</span>
                        </div>
                        <p className="font-medium text-sm text-white truncate">{b.skillTitle}</p>
                        <p className="text-xs text-slate-400">
                          Learner: <strong className="text-slate-200 font-medium">{learner?.name}</strong> •{' '}
                          {formatDateShort(b.startTime)} at {formatTimeShort(b.startTime)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#22D3EE] tabular-nums">
                          <Coins className="w-3.5 h-3.5" />
                          +{b.credits} cr
                        </span>
                        {b.status === 'Booked' && (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleComplete(b.id)}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Complete
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Your Published Offers</h3>
              <span className="text-xs text-slate-400 tabular-nums">{mentorOffers.length} active</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {mentorOffers.map((o) => (
                <div
                  key={o.id}
                  className="p-3.5 rounded-lg bg-[#0B101D] border border-slate-800/90 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <Badge variant="blue">{o.category}</Badge>
                    <span className="text-[#22D3EE] font-semibold tabular-nums">
                      {o.creditCost} cr
                    </span>
                  </div>
                  <p className="text-xs font-medium text-white truncate">{o.title}</p>
                  <p className="text-[11px] text-slate-400">
                    {o.difficulty} • {o.duration} mins
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
