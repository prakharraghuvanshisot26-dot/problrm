import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Download,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { getWalletStats } from '@/services/walletService';
import { useSkillSwapStore } from '@/store/useSkillSwapStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';

export const WalletPage: React.FC = () => {
  const state = useSkillSwapStore();
  const { currentMemberId, members } = state;
  const currentMember = members.find((m) => m.id === currentMemberId) ?? members[0];
  const wallet = getWalletStats(state, currentMember.id);

  const handleExportCsv = () => {
    const headers = ['Transaction ID', 'Date', 'Type', 'Amount', 'Related Session', 'Description'];
    const rows = wallet.transactions.map((t) => [
      t.id,
      t.createdAt,
      t.type,
      String(t.amount),
      t.bookingId,
      `"${t.description.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillswap-wallet-${currentMember.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Credit Wallet"
        description={`Time-credit balance and ledger for ${currentMember.name}.`}
        actions={
          <Button
            variant="secondary"
            size="sm"
            disabled={wallet.transactions.length === 0}
            onClick={handleExportCsv}
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
        }
      />

      {/* Financial Summary Strip */}
      <div className="grid lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Current Balance</span>
            <Badge variant={wallet.isReconciled ? 'green' : 'red'}>
              <ShieldCheck className="w-3 h-3" />
              {wallet.isReconciled ? 'Reconciled' : 'Audit Mismatch'}
            </Badge>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-semibold text-white tabular-nums">
              {wallet.balance}
            </span>
            <span className="text-sm font-medium text-[#22D3EE]">credits</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-3 tabular-nums">
            {wallet.startingCredits} starting + ({wallet.balance - wallet.startingCredits} net) ={' '}
            {wallet.balance} cr
          </p>
        </Card>

        <div className="lg:col-span-7 grid sm:grid-cols-3 gap-4">
          <Card className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Earned</span>
              <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-semibold text-emerald-400 mt-3 tabular-nums">
              +{wallet.totalEarned}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Completed mentoring</p>
          </Card>

          <Card className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Spent</span>
              <ArrowUpRight className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-2xl font-semibold text-rose-400 mt-3 tabular-nums">
              -{wallet.totalSpent}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Session bookings</p>
          </Card>

          <Card className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Refunded</span>
              <RefreshCw className="w-4 h-4 text-[#22D3EE]" />
            </div>
            <p className="text-2xl font-semibold text-[#22D3EE] mt-3 tabular-nums">
              +{wallet.totalRefunded}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Cancelled bookings</p>
          </Card>
        </div>
      </div>

      {/* Transaction Ledger */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Transaction History</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Immutable record of all debits, refunds, and mentoring earnings.
            </p>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            {wallet.transactions.length} entries
          </span>
        </div>

        {wallet.transactions.length === 0 ? (
          <div className="p-12 text-center">
            <Coins className="w-8 h-8 text-slate-600 mx-auto mb-2.5" />
            <p className="text-sm font-medium text-slate-300">No transactions yet</p>
            <p className="text-xs text-slate-500 mt-1">
              You have {wallet.startingCredits} starting credits ready to use.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B101D] text-slate-400 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3 font-medium">Transaction ID</th>
                  <th className="px-5 py-3 font-medium">Date & Time</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Session</th>
                  <th className="px-5 py-3 font-medium">Description</th>
                  <th className="px-5 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {wallet.transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5 font-mono text-slate-300 whitespace-nowrap">
                      {tx.id}
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                      {formatDateTime(tx.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <Badge
                        variant={
                          tx.type === 'Earning'
                            ? 'green'
                            : tx.type === 'Refund'
                            ? 'cyan'
                            : 'red'
                        }
                      >
                        {tx.type}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[#82AEFF] whitespace-nowrap">
                      {tx.bookingId}
                    </td>
                    <td className="px-5 py-3.5 text-slate-200 max-w-xs truncate">
                      {tx.description}
                    </td>
                    <td
                      className={`px-5 py-3.5 font-semibold text-right whitespace-nowrap tabular-nums ${
                        tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} cr
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="flex items-center gap-2 text-xs text-slate-400">
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          Credits spent on bookings are held in escrow and released to the mentor only when the session is completed.
        </span>
      </div>
    </div>
  );
};
