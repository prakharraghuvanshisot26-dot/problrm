import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  ...props
}) => {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#4F8CFF] hover:bg-[#3E7DF2] active:bg-[#346EDB] text-white border border-[#6BA0FF]/30 shadow-sm',
    secondary:
      'bg-[#131C31] hover:bg-[#19243E] active:bg-[#1E2B4A] text-slate-100 border border-slate-700/70 hover:border-slate-600',
    ghost:
      'bg-transparent hover:bg-white/[0.05] active:bg-white/[0.08] text-slate-300 hover:text-white border border-transparent',
    danger:
      'bg-rose-500/10 hover:bg-rose-500/20 active:bg-rose-500/25 text-rose-300 border border-rose-500/30',
    success:
      'bg-emerald-500/10 hover:bg-emerald-500/20 active:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
    md: 'h-9 px-4 text-sm rounded-lg gap-2',
    lg: 'h-11 px-5 text-sm rounded-lg gap-2',
  };

  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F8CFF]/60 disabled:opacity-45 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
      {children}
    </button>
  );
};
