import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'blue' | 'violet' | 'cyan' | 'green' | 'red' | 'amber' | 'slate';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'slate',
  className,
}) => {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    blue: 'bg-[#4F8CFF]/12 text-[#82AEFF] border-[#4F8CFF]/25',
    violet: 'bg-[#8B5CF6]/12 text-[#B69BFF] border-[#8B5CF6]/25',
    cyan: 'bg-[#22D3EE]/10 text-[#67E8F9] border-[#22D3EE]/25',
    green: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/25',
    red: 'bg-rose-500/12 text-rose-300 border-rose-500/25',
    amber: 'bg-amber-500/12 text-amber-300 border-amber-500/25',
    slate: 'bg-slate-800/80 text-slate-300 border-slate-700/70',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border whitespace-nowrap',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
};
