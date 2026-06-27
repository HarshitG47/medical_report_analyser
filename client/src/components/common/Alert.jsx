import React from 'react';
import { AlertCircle, CheckCircle, Info, XCircle } from 'lucide-react';

const Alert = ({ type = 'info', message, className = '' }) => {
  const types = {
    success: {
      bg: 'bg-green-50',
      border: 'border-success',
      text: 'text-success',
      icon: <CheckCircle className="h-5 w-5" />
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-accent',
      text: 'text-accent',
      icon: <XCircle className="h-5 w-5" />
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-400',
      text: 'text-yellow-700',
      icon: <AlertCircle className="h-5 w-5" />
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-400',
      text: 'text-blue-700',
      icon: <Info className="h-5 w-5" />
    }
  };

  const style = types[type] || types.info;

  return (
    <div className={`flex items-start p-4 rounded-lg border ${style.bg} ${style.border} ${className}`}>
      <div className={`flex-shrink-0 ${style.text}`}>
        {style.icon}
      </div>
      <div className="ml-3">
        <p className={`text-sm font-medium ${style.text}`}>
          {message}
        </p>
      </div>
    </div>
  );
};

export default Alert;
