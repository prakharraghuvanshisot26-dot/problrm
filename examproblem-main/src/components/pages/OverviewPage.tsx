import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Coins,
  Compass,
  GraduationCap,
  PlusCircle,
  Star,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDateShort, formatDateTime, formatTimeShort } from '@/lib/utils';
import { getEnrichedOffers } from '@/services/marketplaceService';
import { getWalletStats } from '@/services/walletService';
import { useSkillSwapStore } from '@/store/useSkillSwapStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';

export const OverviewPage: React.FC = () => {
  const state = useSkillSwapStore();
  const { members, currentMemberId, bookings, offers, setActiveView } = state;
  const currentMember = members.find((m) => m.id === currentMemberId) ?? members[0];
  const wallet = getWalletStats(state, currentMember.id);
  const enrichedOffers = getEnrichedOffers(state);

  const myBookings = bookings.filter(
    (b) => b.learnerId === currentMember.id || b.mentorId === currentMember.id
  );
  const upcomingSessions = myBookings
    .filter((b) => b.status === 'Booked')
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const teachingCompleted = bookings.filter(
    (b) => b.mentorId === currentMember.id && b.status === 'Completed'
  ).length;
  const learningCompleted = bookings.filter(
    (b) => b.learnerId === currentMember.id && b.status === 'Completed'
  ).length;
  const myOffers = offers.filter((o) => o.mentorId === currentMember.id);

  const recommendedSkills = enrichedOffers
    .filter((o) => o.mentorId !== currentMember.id && !o.isFullyBooked)
    .sort((a, b) => b.averageRating - a.averageRating)
    .slice(0, 3);

  const popularMentors = members
    .map((m) => {
      const mOffers = offers.filter((o) => o.mentorId === m.id);
      const avg =
        mOffers.length > 0
          ? mOffers.reduce((s, o) => s + o.averageRating, 0) / mOffers.length
          : 0;
      return {
        ...m,
        offerCount: mOffers.length,
        avgRating: Number(avg.toFixed(1)),
      };
    })
    .sort((a, b) => b.avgRating - a.avgRating);

  const chartData = [
    { name: 'Start', credits: wallet.startingCredits },
    { name: 'Earned', credits: wallet.totalEarned },
    { name: 'Spent', credits: wallet.totalSpent },
    { name: 'Refunded', credits: wallet.totalRefunded },
    { name: 'Balance', credits: wallet.balance },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${currentMember.name}`}
        description={currentMember.role}
        actions={
          <>
            <Button size="sm" onClick={() => setActiveView('marketplace')}>
              <Compass className="w-3.5 h-3.5" />
              Discover Skills
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setActiveView('mentor')}>
              <PlusCircle className="w-3.5 h-3.5" />
              Teach a Skill
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setActiveView('wallet')}>
              <Wallet className="w-3.5 h-3.5" />
              View Wallet
            </Button>
          </>
        }
      />

      {/* Command Centre KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Available Credits',
            value: currentMember.balance,
            sub: `Started with ${currentMember.startingCredits} cr`,
            icon: Coins,
            accent: 'text-[#22D3EE]',
          },
          {
            label: 'Upcoming Sessions',
            value: upcomingSessions.length,
            sub: 'Active booked slots',
            icon: Calendar,
            accent: 'text-[#4F8CFF]',
          },
          {
            label: 'Teaching Activity',
            value: teachingCompleted,
            sub: `${myOffers.length} skills offered`,
            icon: BookOpen,
            accent: 'text-[#8B5CF6]',
          },
          {
            label: 'Learning Activity',
            value: learningCompleted,
            sub: 'Completed as learner',
            icon: GraduationCap,
            accent: 'text-emerald-400',
          },
        ].map((stat) => (
          <Card key={stat.label} className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{stat.label}</span>
              <stat.icon className={`w-4 h-4 ${stat.accent}`} />
            </div>
            <p className="text-2xl font-semibold text-white mt-2 tabular-nums">{stat.value}</p>
            <p className="text-[11px] text-slate-500 mt-1">{stat.sub}</p>
          </Card>
        ))}
      </div>

      {/* Upcoming Sessions & Credit Flow Chart */}
      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">Upcoming Sessions</h3>
            <button
              onClick={() => setActiveView('sessions')}
              className="text-xs text-[#4F8CFF] hover:text-[#82AEFF] inline-flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {upcomingSessions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center border border-dashed border-slate-800 rounded-lg">
              <Calendar className="w-8 h-8 text-slate-600 mb-2" />
              <p className="text-sm font-medium text-slate-300">No upcoming sessions</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Explore the Marketplace to book a 1-on-1 session with a peer mentor.
              </p>
              <Button size="sm" className="mt-4" onClick={() => setActiveView('marketplace')}>
                Explore Marketplace
              </Button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingSessions.slice(0, 4).map((b) => {
                const isMentor = b.mentorId === currentMember.id;
                const peer = members.find(
                  (m) => m.id === (isMentor ? b.learnerId : b.mentorId)
                );
                return (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-lg bg-[#0B101D] border border-slate-800/90 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant={isMentor ? 'violet' : 'blue'}>
                          {isMentor ? 'Mentoring' : 'Learning'}
                        </Badge>
                        <span className="text-[11px] font-mono text-slate-500">{b.id}</span>
                      </div>
                      <p className="font-medium text-sm text-white truncate mt-1">
                        {b.skillTitle}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        with {peer?.name ?? 'Peer'} • {formatDateShort(b.startTime)} at{' '}
                        {formatTimeShort(b.startTime)}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#22D3EE] tabular-nums shrink-0">
                      {b.credits} cr
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Credit Breakdown</h3>
              <p className="text-[11px] text-slate-400">Live ledger reconciliation</p>
            </div>
            <Badge variant={wallet.isReconciled ? 'green' : 'red'}>
              {wallet.isReconciled ? 'Reconciled' : 'Mismatch'}
            </Badge>
          </div>
          <div className="h-52 w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148,163,184,0.05)' }}
                  contentStyle={{
                    backgroundColor: '#0B101D',
                    borderColor: 'rgba(148,163,184,0.2)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Bar dataKey="credits" fill="#4F8CFF" radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recommended Skills, Popular Mentors, Recent Transactions */}
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-sm font-semibold text-white">Recommended Skills</h3>
            <button
              onClick={() => setActiveView('marketplace')}
              className="text-xs text-[#4F8CFF] hover:text-[#82AEFF] cursor-pointer"
            >
              See all
            </button>
          </div>
          <div className="space-y-2.5">
            {recommendedSkills.map((offer) => (
              <button
                key={offer.id}
                onClick={() => setActiveView('marketplace')}
                className="w-full text-left p-3 rounded-lg bg-[#0B101D] border border-slate-800/90 hover:border-slate-700 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <Badge variant="blue">{offer.category}</Badge>
                  <span className="text-[#22D3EE] font-semibold tabular-nums">
                    {offer.creditCost} cr
                  </span>
                </div>
                <p className="text-xs font-medium text-white truncate">{offer.title}</p>
                <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-400">
                  <span>{offer.mentorName}</span>
                  <span className="inline-flex items-center gap-1 text-amber-300 tabular-nums">
                    <Star className="w-3 h-3 fill-amber-300" />
                    {offer.averageRating}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-sm font-semibold text-white">Popular Mentors</h3>
            <Award className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <div className="space-y-2.5">
            {popularMentors.map((m) => (
              <div
                key={m.id}
                className="p-3 rounded-lg bg-[#0B101D] border border-slate-800/90 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-md bg-[#131C31] border border-slate-700 flex items-center justify-center text-[11px] font-semibold text-slate-200 shrink-0">
                    {m.avatar}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{m.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {m.offerCount} skills offered
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-amber-300 tabular-nums shrink-0">
                  <Star className="w-3 h-3 fill-amber-300" />
                  {m.avgRating}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-sm font-semibold text-white">Recent Transactions</h3>
            <button
              onClick={() => setActiveView('wallet')}
              className="text-xs text-[#4F8CFF] hover:text-[#82AEFF] cursor-pointer"
            >
              Ledger
            </button>
          </div>
          {wallet.transactions.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-800 rounded-lg">
              <p className="text-xs text-slate-400">No transactions yet</p>
              <p className="text-[11px] text-slate-500 mt-1">
                Book or complete a session to see entries here.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {wallet.transactions.slice(0, 4).map((tx) => (
                <div
                  key={tx.id}
                  className="p-3 rounded-lg bg-[#0B101D] border border-slate-800/90 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{tx.description}</p>
                    <p className="text-[11px] text-slate-500">{formatDateTime(tx.createdAt)}</p>
                  </div>
                  <span
                    className={`text-xs font-semibold tabular-nums shrink-0 ${
                      tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} cr
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
