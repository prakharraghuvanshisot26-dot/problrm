import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  hoverable = false,
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'rounded-xl bg-[#10172A] border border-slate-800/90 shadow-sm',
        hoverable &&
          'transition-colors duration-150 hover:border-slate-600/80 hover:bg-[#131C31]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
