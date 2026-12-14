import { createSeedState } from '@/data/seedData';
import type { SkillSwapState } from '@/types';
import { reconcileMemberWallet } from './walletService';

const STORAGE_KEY = 'skillswap_state_v1';

function isValidState(raw: unknown): raw is SkillSwapState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Partial<SkillSwapState>;

  if (
    s.version !== 1 ||
    typeof s.currentMemberId !== 'string' ||
    typeof s.nextBookingSeq !== 'number' ||
    typeof s.nextTxSeq !== 'number' ||
    !Array.isArray(s.members) ||
    !Array.isArray(s.offers) ||
    !Array.isArray(s.slots) ||
    !Array.isArray(s.bookings) ||
    !Array.isArray(s.transactions) ||
    !Array.isArray(s.reserveLedger) ||
    !Array.isArray(s.ratings) ||
    !Array.isArray(s.notifications)
  ) {
    return false;
  }

  if (s.members.length === 0) return false;
  const memberExists = s.members.some((m) => m.id === s.currentMemberId);
  if (!memberExists) return false;

  // Ensure every member's wallet reconciles with ledger
  for (const member of s.members) {
    if (!reconcileMemberWallet(member, s.transactions)) {
      return false;
    }
  }

  return true;
}

export function loadState(): SkillSwapState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createSeedState();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      saveState(seed);
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (isValidState(parsed)) {
      return parsed;
    }
    // Recover gracefully if stored data is invalid/corrupted
    const recovered = createSeedState();
    saveState(recovered);
    return recovered;
  } catch {
    const recovered = createSeedState();
    saveState(recovered);
    return recovered;
  }
}

export function saveState(state: SkillSwapState): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetDemoState(): SkillSwapState {
  const seed = createSeedState();
  saveState(seed);
  return seed;
}
