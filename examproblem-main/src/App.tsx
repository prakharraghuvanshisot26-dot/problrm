import React from 'react';
import { ToastProvider } from '@/components/ui/Toast';
import { LandingPage } from '@/components/landing/LandingPage';
import { AppShell } from '@/components/layout/AppShell';
import { OverviewPage } from '@/components/pages/OverviewPage';
import { MarketplacePage } from '@/components/pages/MarketplacePage';
import { SessionsPage } from '@/components/pages/SessionsPage';
import { WalletPage } from '@/components/pages/WalletPage';
import { MentorDeskPage } from '@/components/pages/MentorDeskPage';
import { LeaderboardPage } from '@/components/pages/LeaderboardPage';
import { SettingsPage } from '@/components/pages/SettingsPage';
import { useSkillSwapStore } from '@/store/useSkillSwapStore';

export const App: React.FC = () => {
  const { activeView, setActiveView } = useSkillSwapStore();

  return (
    <ToastProvider>
      {activeView === 'landing' ? (
        <LandingPage onEnterPlatform={(target = 'overview') => setActiveView(target)} />
      ) : (
        <AppShell>
          {activeView === 'overview' && <OverviewPage />}
          {activeView === 'marketplace' && <MarketplacePage />}
          {activeView === 'sessions' && <SessionsPage />}
          {activeView === 'wallet' && <WalletPage />}
          {activeView === 'mentor' && <MentorDeskPage />}
          {activeView === 'leaderboard' && <LeaderboardPage />}
          {activeView === 'settings' && <SettingsPage />}
        </AppShell>
      )}
    </ToastProvider>
  );
};

export default App;
