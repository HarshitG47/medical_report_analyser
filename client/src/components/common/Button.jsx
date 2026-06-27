import React from 'react';

const Button = ({ 
  children, 
  variant = 'primary', 
  type = 'button', 
  className = '', 
  isLoading = false,
  ...props 
}) => {
  const baseClasses = 'font-semibold rounded-lg px-6 py-3 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-opacity-50 flex justify-center items-center';
  
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-hover hover:scale-105 hover:shadow-lg focus:ring-primary',
    outline: 'border-2 border-primary text-primary hover:bg-primary-light hover:scale-105 focus:ring-primary',
    secondary: 'bg-surface-card text-text-secondary hover:bg-border-light hover:scale-105 focus:ring-border-dark',
    danger: 'bg-accent text-white hover:bg-accent-secondary hover:scale-105 hover:shadow-lg focus:ring-accent'
  };

  return (
    <button 
      type={type} 
      className={`${baseClasses} ${variants[variant]} ${className} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : null}
      {children}
    </button>
  );
};

export default Button;
