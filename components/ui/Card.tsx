import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', dark = false }) => {
  return (
    <div 
      className={`
        rounded-[2rem] p-6 shadow-sm transition-all duration-300
        ${dark ? 'bg-nixtio-black text-white' : 'bg-white text-nixtio-black'}
        ${className}
      `}
    >
      {children}
    </div>
  );
};