import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverEffect?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  onClick,
  hoverEffect = true
}) => {
  return (
    <div
      onClick={onClick}
      className={`relative bg-[#171f33]/40 backdrop-blur-xl border border-white/10 rounded-2xl p-5 text-slate-100 ${
        hoverEffect ? 'transition-all duration-300 hover:border-amber-400/30 hover:bg-[#171f33]/60' : ''
      } ${onClick ? 'cursor-pointer active:scale-[0.99]' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
