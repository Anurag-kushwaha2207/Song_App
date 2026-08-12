import React from 'react';

interface GlowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'glass';
  children: React.ReactNode;
  className?: string;
}

export const GlowButton: React.FC<GlowButtonProps> = ({
  variant = 'primary',
  children,
  className = '',
  ...props
}) => {
  if (variant === 'primary') {
    return (
      <button
        {...props}
        className={`w-full min-h-[48px] bg-amber-400 text-slate-950 font-['Plus_Jakarta_Sans'] font-semibold text-base rounded-full flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(242,202,80,0.3)] hover:shadow-[0_0_35px_rgba(242,202,80,0.5)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      >
        {children}
      </button>
    );
  }

  if (variant === 'secondary') {
    return (
      <button
        {...props}
        className={`w-full min-h-[48px] bg-[#171f33]/80 border border-amber-400/30 text-amber-300 font-['Plus_Jakarta_Sans'] font-semibold text-base rounded-full flex items-center justify-center gap-2 hover:bg-amber-400/10 hover:border-amber-400/60 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      >
        {children}
      </button>
    );
  }

  return (
    <button
      {...props}
      className={`w-full min-h-[48px] bg-[#171f33]/40 backdrop-blur-xl border border-white/10 text-slate-100 font-['Plus_Jakarta_Sans'] font-medium text-base rounded-full flex items-center justify-center gap-2 hover:bg-white/10 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </button>
  );
};
