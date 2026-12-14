import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  CalendarCheck,
  ChevronDown,
  Coins,
  Compass,
  ExternalLink,
  LayoutDashboard,
  Settings,
  Sparkles,
  Trophy,
  Wallet,
} from 'lucide-react';
import { cn, formatDateTime } from '@/lib/utils';
import { useSkillSwapStore, type AppView } from '@/store/useSkillSwapStore';

interface AppShellProps {
  children: React.ReactNode;
}

const PRIMARY_NAV: Array<{
  id: AppView;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Marketplace', shortLabel: 'Market', icon: Compass },
  { id: 'sessions', label: 'My Sessions', shortLabel: 'Sessions', icon: CalendarCheck },
  { id: 'wallet', label: 'Credit Wallet', shortLabel: 'Wallet', icon: Wallet },
  { id: 'mentor', label: 'Mentor Desk', shortLabel: 'Mentor', icon: Briefcase },
];

const SECONDARY_NAV: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    activeView,
    setActiveView,
    members,
    currentMemberId,
    switchMember,
    notifications,
    markNotificationsRead,
  } = useSkillSwapStore();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const currentMember = members.find((m) => m.id === currentMemberId) ?? members[0];
  const memberNotifs = notifications.filter((n) => n.memberId === currentMember.id);
  const unreadCount = memberNotifs.filter((n) => !n.read).length;

  const currentNavLabel =
    [...PRIMARY_NAV, ...SECONDARY_NAV].find((n) => n.id === activeView)?.label ?? 'SkillSwap';

  return (
    <div className="min-h-screen bg-[#080B16] text-slate-100 flex">
      {/* Desktop Linear-style Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-[#0B101D]">
        <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800/80">
          <button
            onClick={() => setActiveView('landing')}
            className="flex items-center gap-2.5 cursor-pointer group focus-visible:outline-none"
          >
            <div className="w-7 h-7 rounded-lg bg-[#4F8CFF] flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm tracking-tight text-white group-hover:text-[#82AEFF] transition-colors">
              SkillSwap
            </span>
          </button>
          <button
            onClick={() => setActiveView('landing')}
            title="Public Landing Page"
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
          <div>
            <p className="px-2.5 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Workspace
            </p>
            <nav className="space-y-0.5">
              {PRIMARY_NAV.map((item) => {
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={cn(
                      'w-full relative flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer',
                      active
                        ? 'bg-[#131C31] text-white'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.03]'
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-[#4F8CFF]" />
                    )}
                    <item.icon
                      className={cn('w-4 h-4 shrink-0', active ? 'text-[#4F8CFF]' : 'text-slate-500')}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <p className="px-2.5 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Community
            </p>
            <nav className="space-y-0.5">
              {SECONDARY_NAV.map((item) => {
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={cn(
                      'w-full relative flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer',
                      active
                        ? 'bg-[#131C31] text-white'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.03]'
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-[#4F8CFF]" />
                    )}
                    <item.icon
                      className={cn('w-4 h-4 shrink-0', active ? 'text-[#4F8CFF]' : 'text-slate-500')}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sidebar Wallet Summary */}
        <div className="p-3 border-t border-slate-800/80">
          <button
            onClick={() => setActiveView('wallet')}
            className="w-full p-3 rounded-lg bg-[#10172A] border border-slate-800 hover:border-slate-700 transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Available Credits</span>
              <Coins className="w-3.5 h-3.5 text-[#22D3EE]" />
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-lg font-semibold text-white tabular-nums">
                {currentMember.balance}
              </span>
              <span className="text-xs text-slate-400">credits</span>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Top Bar */}
        <header
          ref={headerRef}
          className="sticky top-0 z-30 h-14 border-b border-slate-800/80 bg-[#080B16]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setActiveView('landing')}
              className="lg:hidden w-7 h-7 rounded-lg bg-[#4F8CFF] flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Go to landing page"
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500">SkillSwap</span>
              <span className="hidden sm:inline text-slate-700">/</span>
              <span className="font-medium text-white truncate">{currentNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Credit Balance Pill */}
            <button
              onClick={() => setActiveView('wallet')}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-[#10172A] border border-slate-800 hover:border-slate-700 text-xs font-medium text-white transition-colors cursor-pointer tabular-nums"
            >
              <Coins className="w-3.5 h-3.5 text-[#22D3EE]" />
              <span>{currentMember.balance}</span>
              <span className="hidden sm:inline text-slate-400">cr</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative h-8 w-8 rounded-lg bg-[#10172A] border border-slate-800 hover:border-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#4F8CFF] text-[10px] font-semibold flex items-center justify-center text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#10172A] border border-slate-700/80 shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                    <span className="text-xs font-semibold text-white">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markNotificationsRead}
                        className="text-[11px] text-[#4F8CFF] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-1.5">
                    {memberNotifs.length === 0 ? (
                      <p className="text-xs text-slate-400 py-5 text-center">
                        You are all caught up.
                      </p>
                    ) : (
                      memberNotifs.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          className={cn(
                            'p-2.5 rounded-lg text-xs border',
                            n.read
                              ? 'bg-[#0B101D] border-slate-800/80 text-slate-400'
                              : 'bg-[#131C31] border-[#4F8CFF]/30 text-slate-100'
                          )}
                        >
                          <p className="font-medium text-white">{n.title}</p>
                          <p className="text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                          <p className="text-[10px] text-slate-500 mt-1">
                            {formatDateTime(n.createdAt)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Switcher */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 h-8 pl-1.5 pr-2.5 rounded-lg bg-[#10172A] border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer"
              >
                <span className="w-5 h-5 rounded bg-[#4F8CFF]/20 border border-[#4F8CFF]/40 text-[#82AEFF] flex items-center justify-center text-[10px] font-semibold">
                  {currentMember.avatar}
                </span>
                <span className="hidden sm:inline text-xs font-medium text-slate-100 max-w-[120px] truncate">
                  {currentMember.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl bg-[#10172A] border border-slate-700/80 shadow-xl p-1.5 z-50">
                  <div className="px-2.5 py-1.5 border-b border-slate-800 mb-1">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                      Switch Demo Member
                    </p>
                  </div>
                  <div className="space-y-0.5">
                    {members.map((m) => {
                      const isCurrent = m.id === currentMember.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => {
                            switchMember(m.id);
                            setProfileOpen(false);
                          }}
                          className={cn(
                            'w-full flex items-center justify-between gap-2 p-2 rounded-lg text-left transition-colors cursor-pointer',
                            isCurrent
                              ? 'bg-[#131C31] border border-[#4F8CFF]/35'
                              : 'hover:bg-white/[0.04] border border-transparent'
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-md bg-[#0B101D] border border-slate-700 flex items-center justify-center text-[11px] font-semibold text-slate-200 shrink-0">
                              {m.avatar}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-white truncate">{m.name}</p>
                              <p className="text-[11px] text-slate-400 truncate">{m.role}</p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-[#22D3EE] tabular-nums shrink-0">
                            {m.balance} cr
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-800 bg-[#0B101D]/95 backdrop-blur-md px-1.5 py-1.5 flex items-center justify-around">
        {PRIMARY_NAV.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1 rounded-lg text-[10px] font-medium cursor-pointer transition-colors',
                active ? 'text-[#4F8CFF]' : 'text-slate-400'
              )}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          onClick={() => setActiveView('settings')}
          className={cn(
            'flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1 rounded-lg text-[10px] font-medium cursor-pointer transition-colors',
            activeView === 'settings' || activeView === 'leaderboard'
              ? 'text-[#4F8CFF]'
              : 'text-slate-400'
          )}
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
      </nav>
    </div>
  );
};
