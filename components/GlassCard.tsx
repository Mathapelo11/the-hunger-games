import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverEffect?: boolean;
  isLightMode?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = "", 
  onClick,
  hoverEffect = false,
  isLightMode = false
}) => {
  const baseStyles = "relative overflow-hidden rounded-2xl p-6 transition-all duration-300 ease-out border shadow-xl backdrop-blur-xl";
  
  // Dark mode styles (Default)
  const darkStyles = "bg-white/5 border-white/10 text-slate-100";
  const darkHoverStyles = hoverEffect ? "hover:bg-white/10 hover:scale-[1.02] hover:shadow-2xl hover:border-white/20 cursor-pointer" : "";

  // Light mode styles
  const lightStyles = "bg-white/70 border-white/40 text-slate-800 shadow-slate-200/50";
  const lightHoverStyles = hoverEffect ? "hover:bg-white/90 hover:scale-[1.02] hover:shadow-slate-300/50 hover:border-white/60 cursor-pointer" : "";

  return (
    <div 
      onClick={onClick}
      className={`
        ${baseStyles}
        ${isLightMode ? lightStyles : darkStyles}
        ${isLightMode ? lightHoverStyles : darkHoverStyles}
        ${className}
      `}
    >
      {children}
    </div>
  );
};