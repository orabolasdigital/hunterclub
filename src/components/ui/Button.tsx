import React from 'react';
import { Link } from 'react-router-dom';

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  href?: string;
  children?: React.ReactNode;
};

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md',
  className = '', 
  icon,
  iconPosition = 'left',
  fullWidth,
  href,
  ...props 
}: ButtonProps) {
  
  const baseClasses = "inline-flex items-center justify-center tracking-wider uppercase transition-all duration-200 font-oswald font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-center select-none touch-manipulation active:scale-[0.98]";
  
  const variantClasses = {
    primary: "btn-rg text-[#FAFAFA]",
    secondary: "neon-btn-outline text-[#FAFAFA]",
    success: "border border-rg-success bg-[#050505] text-rg-success hover:bg-rg-success hover:text-white rounded-[8px] no-neon",
    danger: "border border-[#F50080] bg-[#050505] text-[#F50080] hover:bg-[#F50080] hover:text-white rounded-[8px] no-neon",
    outline: "neon-btn-outline text-[#FAFAFA]",
    ghost: "border border-transparent bg-transparent text-[#C084FC] hover:bg-[#141414] hover:text-[#FAFAFA] rounded-[8px] no-neon",
  };

  const sizeClasses = {
    sm: "min-h-[44px] px-4 py-2 text-xs rounded-[8px]",
    md: "min-h-[46px] px-6 py-2.5 text-[15px] rounded-[8px]",
    lg: "min-h-[52px] px-7 py-3.5 text-base font-bold rounded-[8px]",
  };

  const widthClass = fullWidth ? "w-full" : "";

  const finalClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`.trim();

  const content = (
    <>
      {icon && iconPosition === 'left' && <span className={children ? "mr-2" : ""}>{icon}</span>}
      {children}
      {icon && iconPosition === 'right' && <span className={children ? "ml-2" : ""}>{icon}</span>}
    </>
  );

  if (href) {
    if (href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel')) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={finalClasses}>
          {content}
        </a>
      );
    }
    return (
      <Link to={href} className={finalClasses}>
        {content}
      </Link>
    );
  }

  return (
    <button className={finalClasses} {...props}>
      {content}
    </button>
  );
}
