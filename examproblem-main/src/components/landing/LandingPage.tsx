import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Coins,
  Compass,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import { ROLL_NUMBER } from '@/data/seedData';
import { getEnrichedOffers } from '@/services/marketplaceService';
import { useSkillSwapStore } from '@/store/useSkillSwapStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface LandingPageProps {
  onEnterPlatform: (target?: 'overview' | 'marketplace' | 'mentor') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterPlatform }) => {
  const state = useSkillSwapStore();
  const featuredOffers = getEnrichedOffers(state).slice(0, 6);

  return (
    <div className="min-h-screen bg-[#080B16] text-slate-100 subtle-grid overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#080B16]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#4F8CFF] flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm tracking-tight text-white">SkillSwap</span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-400">
            <a href="#discover-skills" className="hover:text-white transition-colors">
              Discover Skills
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md bg-[#10172A] border border-slate-800 text-[11px] text-slate-300 font-mono">
              Roll Number: {ROLL_NUMBER}
            </span>
            <Button size="sm" onClick={() => onEnterPlatform('overview')}>
              Enter Platform
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-16 pb-20 sm:pt-24 sm:pb-28 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#10172A] border border-slate-800 text-xs font-medium text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE]" />
              Peer-to-Peer Time-Credit Exchange
            </div>

            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.08]">
              Your Skills Have Value.
            </h1>

            <p className="text-base text-slate-400 max-w-lg leading-relaxed">
              Teach what you know. Learn what you love. Exchange knowledge without exchanging money.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" onClick={() => onEnterPlatform('marketplace')}>
                Explore Skills
                <Compass className="w-4 h-4" />
              </Button>
              <a href="#how-it-works">
                <Button variant="secondary" size="lg">
                  How It Works
                </Button>
              </a>
            </div>

            <div className="sm:hidden">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#10172A] border border-slate-800 text-[11px] text-slate-300 font-mono">
                Roll Number: {ROLL_NUMBER}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-800/80 max-w-md">
              <div>
                <p className="text-xl font-semibold text-white tabular-nums">
                  {state.offers.length}+
                </p>
                <p className="text-xs text-slate-400 mt-0.5">Skill Offers</p>
              </div>
              <div>
                <p className="text-xl font-semibold text-[#22D3EE] tabular-nums">10 cr</p>
                <p className="text-xs text-slate-400 mt-0.5">Starting Balance</p>
              </div>
              <div>
                <p className="text-xl font-semibold text-white tabular-nums">$0</p>
                <p className="text-xs text-slate-400 mt-0.5">Zero Fees</p>
              </div>
            </div>
          </div>

          {/* Exchange Flow Card */}
          <div className="lg:col-span-6">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-medium text-slate-400">
                  Time-Credit Escrow Flow
                </span>
                <Badge variant="cyan">Verified Ledger</Badge>
              </div>

              <div className="p-4 rounded-lg bg-[#0B101D] border border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#4F8CFF]/15 border border-[#4F8CFF]/30 text-[#82AEFF] flex items-center justify-center text-xs font-semibold shrink-0">
                    AS
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">Aditya Sharma</p>
                    <p className="text-xs text-slate-400 truncate">
                      Teaches Python Automation (60m)
                    </p>
                  </div>
                </div>
                <Badge variant="green">+3 cr on completion</Badge>
              </div>

              <div className="flex items-center gap-3 px-2">
                <div className="h-px flex-1 bg-slate-800" />
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-300 bg-[#131C31] border border-slate-700/70 px-3 py-1 rounded-md tabular-nums">
                  <Coins className="w-3.5 h-3.5 text-[#22D3EE]" />
                  3 Time Credits Exchanged
                </span>
                <div className="h-px flex-1 bg-slate-800" />
              </div>

              <div className="p-4 rounded-lg bg-[#0B101D] border border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#B69BFF] flex items-center justify-center text-xs font-semibold shrink-0">
                    RV
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">Rahul Verma</p>
                    <p className="text-xs text-slate-400 truncate">
                      Learns Python • Teaches Brand Design
                    </p>
                  </div>
                </div>
                <Badge variant="blue">-3 cr booked</Badge>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Credits release only when session completes</span>
                <button
                  onClick={() => onEnterPlatform('overview')}
                  className="text-[#4F8CFF] hover:text-[#82AEFF] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  Open Dashboard <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-16 px-4 sm:px-6 border-t border-slate-800/80 bg-[#0B101D]/60"
      >
        <div className="max-w-6xl mx-auto">
          <div className="max-w-xl mb-10">
            <p className="text-xs font-medium uppercase tracking-wider text-[#4F8CFF] mb-2">
              Workflow
            </p>
            <h2 className="text-2xl font-semibold text-white">How SkillSwap Works</h2>
            <p className="text-sm text-slate-400 mt-1.5">
              Every member begins with 10 credits. Teach sessions to earn, and spend credits to learn.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                icon: BookOpen,
                title: 'Publish or Discover',
                desc: 'Browse 13 student skill categories or publish your own 30 or 60-minute mentoring session.',
              },
              {
                step: '02',
                icon: Clock,
                title: 'Book an Open Slot',
                desc: 'Select a slot over the next 7 days with automatic overlap and active-booking validation.',
              },
              {
                step: '03',
                icon: Coins,
                title: 'Complete, Earn & Rate',
                desc: 'Mentors earn credits after session completion. Learners submit verified 1–5 star ratings.',
              },
            ].map((item) => (
              <Card key={item.step} className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-8 h-8 rounded-lg bg-[#0B101D] border border-slate-800 flex items-center justify-center">
                    <item.icon className="w-4 h-4 text-[#4F8CFF]" />
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">{item.step}</span>
                </div>
                <h3 className="text-sm font-semibold text-white mb-1.5">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Discover Skills */}
      <section id="discover-skills" className="py-16 px-4 sm:px-6 border-t border-slate-800/80">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#22D3EE] mb-2">
                Marketplace
              </p>
              <h2 className="text-2xl font-semibold text-white">Discover Peer-Led Skills</h2>
            </div>
            <Button variant="secondary" size="sm" onClick={() => onEnterPlatform('marketplace')}>
              Browse All {state.offers.length} Offers
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredOffers.map((offer) => (
              <Card
                key={offer.id}
                hoverable
                onClick={() => onEnterPlatform('marketplace')}
                className="p-5 cursor-pointer flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <Badge variant="blue">{offer.category}</Badge>
                    <span className="text-xs font-semibold text-[#22D3EE] tabular-nums">
                      {offer.creditCost} cr
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white leading-snug">
                    {offer.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-300">
                  <span>{offer.mentorName}</span>
                  <span className="inline-flex items-center gap-1 text-amber-300 tabular-nums">
                    <Star className="w-3 h-3 fill-amber-300" />
                    {offer.averageRating} ({offer.reviewCount})
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Mentor & Learner Split */}
      <section className="py-16 px-4 sm:px-6 border-t border-slate-800/80 bg-[#0B101D]/60">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-5">
          <Card className="p-6 flex flex-col justify-between gap-5">
            <div>
              <Award className="w-5 h-5 text-[#4F8CFF] mb-3" />
              <h3 className="text-base font-semibold text-white">Become a Mentor</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Publish 30 or 60-minute sessions, manage incoming learner bookings, and earn credits upon completion.
              </p>
            </div>
            <div>
              <Button variant="secondary" size="sm" onClick={() => onEnterPlatform('mentor')}>
                Open Mentor Desk
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </Card>

          <Card className="p-6 flex flex-col justify-between gap-5">
            <div>
              <Users className="w-5 h-5 text-[#8B5CF6] mb-3" />
              <h3 className="text-base font-semibold text-white">Learn From Your Peers</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Book focused 1-on-1 sessions with top student mentors across engineering, design, and communication.
              </p>
            </div>
            <div>
              <Button variant="secondary" size="sm" onClick={() => onEnterPlatform('marketplace')}>
                Explore Marketplace
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Why SkillSwap */}
      <section id="about" className="py-16 px-4 sm:px-6 border-t border-slate-800/80">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-semibold text-white mb-8">Why SkillSwap?</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Escrow Accounting',
                desc: 'Credits transfer to mentors only after session completion.',
              },
              {
                icon: Clock,
                title: 'Fair Refunds',
                desc: '100% refund 2+ hours before start; 50% whole-credit under 2 hours.',
              },
              {
                icon: Zap,
                title: 'Conflict Protection',
                desc: 'Automatic time-overlap and active-booking guardrails.',
              },
              {
                icon: Star,
                title: 'Verified Reviews',
                desc: 'One 1–5 star rating per completed booking.',
              },
            ].map((item) => (
              <Card key={item.title} className="p-5">
                <item.icon className="w-4 h-4 text-[#22D3EE] mb-3" />
                <h3 className="text-sm font-semibold text-white mb-1">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 px-4 sm:px-6 border-t border-slate-800/80">
        <div className="max-w-4xl mx-auto rounded-xl p-8 sm:p-10 bg-[#10172A] border border-slate-800 text-center space-y-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#22D3EE]">
            YOUR KNOWLEDGE IS YOUR CURRENCY
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white">
            Teach one hour. Learn one hour.
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Exchange knowledge, not money. Try all 4 shared demo accounts right in your browser.
          </p>
          <div className="pt-2">
            <Button size="lg" onClick={() => onEnterPlatform('overview')}>
              Enter SkillSwap
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#4F8CFF]" />
            <span className="font-medium text-slate-300">SkillSwap</span>
            <span>— Peer-to-Peer Skill Exchange</span>
          </div>
          <span className="font-mono text-slate-400">Roll Number: {ROLL_NUMBER}</span>
        </div>
      </footer>
    </div>
  );
};
