import React from 'react';
import { Award, Coins, Star } from 'lucide-react';
import { useSkillSwapStore } from '@/store/useSkillSwapStore';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';

export const LeaderboardPage: React.FC = () => {
  const { members, offers, bookings, transactions } = useSkillSwapStore();

  const ranked = members
    .map((m) => {
      const mOffers = offers.filter((o) => o.mentorId === m.id);
      const completedCount = bookings.filter(
        (b) => b.mentorId === m.id && b.status === 'Completed'
      ).length;
      const earned = transactions
        .filter((t) => t.memberId === m.id && t.type === 'Earning')
        .reduce((s, t) => s + t.amount, 0);
      const avgRating =
        mOffers.length > 0
          ? Number(
              (mOffers.reduce((s, o) => s + o.averageRating, 0) / mOffers.length).toFixed(1)
            )
          : 0;
      return {
        ...m,
        offerCount: mOffers.length,
        completedCount,
        earned,
        avgRating,
      };
    })
    .sort((a, b) => b.earned - a.earned || b.avgRating - a.avgRating);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Mentor Leaderboard"
        description="Rankings based on mentoring credits earned, completed sessions, and peer ratings."
      />

      <div className="space-y-3">
        {ranked.map((m, idx) => (
          <Card key={m.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-8 h-8 rounded-lg bg-[#0B101D] border border-slate-800 flex items-center justify-center font-semibold text-xs text-slate-300 tabular-nums">
                #{idx + 1}
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#4F8CFF]/15 border border-[#4F8CFF]/30 text-[#82AEFF] flex items-center justify-center font-semibold text-xs">
                {m.avatar}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm text-white">{m.name}</p>
                  {idx === 0 && <Badge variant="amber">Top Mentor</Badge>}
                </div>
                <p className="text-xs text-slate-400">{m.role}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs tabular-nums">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Award className="w-3.5 h-3.5 text-[#4F8CFF]" />
                <span>{m.completedCount} completed</span>
              </div>
              <div className="flex items-center gap-1.5 text-amber-300">
                <Star className="w-3.5 h-3.5 fill-amber-300" />
                <span>{m.avgRating} avg</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <Coins className="w-3.5 h-3.5" />
                <span>{m.earned} earned</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
