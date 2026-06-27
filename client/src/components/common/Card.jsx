import React from 'react';

const Card = ({ children, className = '', hoverEffect = false, ...props }) => {
  return (
    <div 
      className={`bg-white dark:bg-slate-900 rounded-[10px] p-6 shadow-sm border border-border-light dark:border-slate-800 transition-all duration-300 ${hoverEffect ? 'hover:shadow-xl hover:border-border dark:hover:border-slate-700 hover:scale-[1.01]' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
