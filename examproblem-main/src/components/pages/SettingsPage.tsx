import React, { useState } from 'react';
import { RotateCcw, Shield, Users } from 'lucide-react';
import { cn, formatDateTime } from '@/lib/utils';
import { useSkillSwapStore } from '@/store/useSkillSwapStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { useToast } from '@/components/ui/Toast';

export const SettingsPage: React.FC = () => {
  const {
    members,
    currentMemberId,
    switchMember,
    reserveLedger,
    resetDemoData,
  } = useSkillSwapStore();
  const { toast } = useToast();

  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleReset = () => {
    resetDemoData();
    setConfirmOpen(false);
    toast({
      title: 'Demo Data Restored',
      message: 'All members, balances (10 cr), offers, slots, bookings, and ledgers have been reset.',
      type: 'info',
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Settings"
        description="Switch shared demo member profiles, inspect the reserve ledger, or reset demo data."
      />

      {/* Shared Demo Member System */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Users className="w-4 h-4 text-[#4F8CFF]" />
          <div>
            <h3 className="text-sm font-semibold text-white">Shared Demo Member System</h3>
            <p className="text-xs text-slate-400">
              All 4 members operate on the exact same LocalStorage dataset.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {members.map((m) => {
            const active = m.id === currentMemberId;
            return (
              <button
                key={m.id}
                onClick={() => switchMember(m.id)}
                className={cn(
                  'p-3.5 rounded-lg border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer',
                  active
                    ? 'bg-[#131C31] border-[#4F8CFF]'
                    : 'bg-[#0B101D] border-slate-800 hover:border-slate-700'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#4F8CFF]/15 border border-[#4F8CFF]/30 text-[#82AEFF] flex items-center justify-center text-xs font-semibold shrink-0">
                    {m.avatar}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{m.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{m.role}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-semibold text-[#22D3EE] tabular-nums">
                    {m.balance} cr
                  </p>
                  {active && <Badge variant="blue" className="mt-1">Active</Badge>}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Platform Reserve Ledger */}
      <Card className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shield className="w-4 h-4 text-[#22D3EE]" />
            <div>
              <h3 className="text-sm font-semibold text-white">Platform Reserve Ledger</h3>
              <p className="text-xs text-slate-400">
                Records non-refunded portions of late cancellations so credits are never silently destroyed.
              </p>
            </div>
          </div>
          <Badge variant="cyan">
            {reserveLedger.reduce((s, r) => s + r.amount, 0)} cr reserved
          </Badge>
        </div>

        {reserveLedger.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">
            No late-cancellation reserve entries recorded yet.
          </p>
        ) : (
          <div className="space-y-2">
            {reserveLedger.map((entry) => (
              <div
                key={entry.id}
                className="p-3 rounded-lg bg-[#0B101D] border border-slate-800 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="text-slate-200">{entry.reason}</p>
                  <p className="text-[11px] text-slate-500">{formatDateTime(entry.createdAt)}</p>
                </div>
                <span className="font-semibold text-[#22D3EE] tabular-nums">
                  +{entry.amount} cr
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Reset Demo Data */}
      <Card className="p-5 sm:p-6 border-rose-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-white">Reset Demo Data</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Restore all 4 demo members to 10 credits, clear bookings/transactions, and regenerate 7-day slots.
          </p>
        </div>
        <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </Button>
      </Card>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Demo Data Reset"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300">
            This will erase all current bookings, transactions, custom offers, and ratings, and restore the initial SkillSwap demo state.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleReset}>
              Yes, Reset Everything
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
