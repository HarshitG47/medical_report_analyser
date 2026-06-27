import React from 'react';

const Input = ({ label, id, error, ...props }) => {
  return (
    <div className="mb-4 w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-text-secondary mb-1">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full px-4 py-3 rounded-lg border bg-white focus:outline-none focus:ring-1 transition-all duration-200 text-text-primary placeholder-text-muted
          ${error 
            ? 'border-accent focus:border-accent focus:ring-accent' 
            : 'border-border-dark focus:border-primary focus:ring-primary'
          }`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-accent">{error}</p>}
    </div>
  );
};

export default Input;
