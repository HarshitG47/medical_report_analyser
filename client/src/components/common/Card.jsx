import React from 'react';

const Card = ({ children, className = '', hoverEffect = false, ...props }) => {
  return (
    <div 
      className={`bg-white rounded-[10px] p-6 shadow-sm border border-border-light transition-all duration-300 ${hoverEffect ? 'hover:shadow-2xl hover:border-border hover:scale-[1.02]' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
