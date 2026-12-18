import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'outline' | 'custom';
  color?: string; // used for custom variant ONLY
  className?: string;
  size?: string;
  key?: any;
}

export function Badge({ children, variant = 'primary', color, className = '', ...props }: BadgeProps) {
  const baseClasses = "inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-oswald uppercase tracking-widest rounded-sm";
  
  if (variant === 'custom' && color) {
    return (
      <span 
        className={`${baseClasses} ${className}`}
        style={{
          backgroundColor: `${color}15`,
          color: color,
          border: `1px solid ${color}40`,
        }}
        {...props}
      >
        {children}
      </span>
    );
  }

  const variantClasses = {
    primary: "bg-[#F50080]/20 text-[#ff5a63] border border-[#F50080]/50 rounded-full",
    secondary: "bg-[#141414] text-[#e0d6df] border border-[#A855F7]/40 rounded-full",
    success: "bg-green-500/10 text-green-400 border border-green-500/30 rounded-full",
    danger: "bg-red-500/15 text-red-400 border border-red-500/40 rounded-full",
    warning: "bg-[#C084FC]/15 text-[#C084FC] border border-[#C084FC]/40 rounded-full",
    info: "bg-[#4934A6]/25 text-[#ff6b93] border border-[#A855F7]/50 rounded-full",
    outline: "bg-transparent text-[#e0d6df] border border-[#A855F7]/50 rounded-full",
    custom: "" // Handled above
  };

  return (
    <span className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
}
