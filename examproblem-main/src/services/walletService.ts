import type {
  Member,
  ReserveLedgerEntry,
  SkillSwapState,
  Transaction,
  TransactionType,
} from '@/types';

function formatTxId(seq: number): string {
  return `TX-${new Date().getFullYear()}-${String(seq).padStart(5, '0')}`;
}

export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const member = state.members.find((m) => m.id === memberId);
  return member ? member.balance : 0;
}

export function getMemberTransactions(
  state: SkillSwapState,
  memberId: string
): Transaction[] {
  return state.transactions
    .filter((tx) => tx.memberId === memberId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getWalletStats(state: SkillSwapState, memberId: string) {
  const member = state.members.find((m) => m.id === memberId);
  const txs = getMemberTransactions(state, memberId);

  const totalEarned = txs
    .filter((t) => t.type === 'Earning')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSpent = txs
    .filter((t) => t.type === 'Booking')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalRefunded = txs
    .filter((t) => t.type === 'Refund')
    .reduce((sum, t) => sum + t.amount, 0);

  const startingCredits = member?.startingCredits ?? 10;
  const ledgerNet = txs.reduce((sum, t) => sum + t.amount, 0);
  const reconciledBalance = startingCredits + ledgerNet;

  return {
    balance: member?.balance ?? 0,
    startingCredits,
    totalEarned,
    totalSpent,
    totalRefunded,
    reconciledBalance,
    isReconciled: (member?.balance ?? 0) === reconciledBalance,
    transactions: txs,
  };
}

export function reconcileMemberWallet(member: Member, transactions: Transaction[]): boolean {
  const ledgerNet = transactions
    .filter((t) => t.memberId === member.id)
    .reduce((sum, t) => sum + t.amount, 0);
  return member.startingCredits + ledgerNet === member.balance;
}

function appendTransaction(
  state: SkillSwapState,
  params: {
    memberId: string;
    type: TransactionType;
    amount: number;
    bookingId: string;
    description: string;
    now: Date;
  }
): SkillSwapState {
  const txId = formatTxId(state.nextTxSeq);
  const tx: Transaction = {
    id: txId,
    memberId: params.memberId,
    type: params.type,
    amount: params.amount,
    bookingId: params.bookingId,
    description: params.description,
    createdAt: params.now.toISOString(),
  };

  const members = state.members.map((m) =>
    m.id === params.memberId ? { ...m, balance: m.balance + params.amount } : m
  );

  return {
    ...state,
    nextTxSeq: state.nextTxSeq + 1,
    members,
    transactions: [tx, ...state.transactions],
  };
}

export function recordBookingDebit(
  state: SkillSwapState,
  params: {
    learnerId: string;
    amount: number;
    bookingId: string;
    skillTitle: string;
    now: Date;
  }
): SkillSwapState {
  return appendTransaction(state, {
    memberId: params.learnerId,
    type: 'Booking',
    amount: -Math.abs(params.amount),
    bookingId: params.bookingId,
    description: `Booked "${params.skillTitle}"`,
    now: params.now,
  });
}

export function recordCancellationRefund(
  state: SkillSwapState,
  params: {
    learnerId: string;
    originalCredits: number;
    refundAmount: number;
    bookingId: string;
    skillTitle: string;
    now: Date;
  }
): SkillSwapState {
  let nextState = state;

  if (params.refundAmount > 0) {
    nextState = appendTransaction(nextState, {
      memberId: params.learnerId,
      type: 'Refund',
      amount: params.refundAmount,
      bookingId: params.bookingId,
      description: `Refund for cancelled "${params.skillTitle}" (${params.refundAmount}/${params.originalCredits} credits)`,
      now: params.now,
    });
  }

  const forfeited = params.originalCredits - params.refundAmount;
  if (forfeited > 0) {
    const reserveEntry: ReserveLedgerEntry = {
      id: `RES-${params.bookingId}`,
      bookingId: params.bookingId,
      amount: forfeited,
      reason: `Late cancellation fee (< 2h before start) for "${params.skillTitle}"`,
      createdAt: params.now.toISOString(),
    };
    nextState = {
      ...nextState,
      reserveLedger: [reserveEntry, ...nextState.reserveLedger],
    };
  }

  return nextState;
}

export function recordMentorEarning(
  state: SkillSwapState,
  params: {
    mentorId: string;
    amount: number;
    bookingId: string;
    skillTitle: string;
    now: Date;
  }
): SkillSwapState {
  return appendTransaction(state, {
    memberId: params.mentorId,
    type: 'Earning',
    amount: Math.abs(params.amount),
    bookingId: params.bookingId,
    description: `Completed mentoring session "${params.skillTitle}"`,
    now: params.now,
  });
}
