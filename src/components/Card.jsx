import React from 'react';

export const Card = ({ children, className = '', hoverable = false, bodyStyle = {}, ...props }) => {
  const baseClasses = 'bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden transition-all duration-200';
  const hoverClasses = hoverable ? 'hover:shadow-md cursor-pointer' : '';
  const darkClasses = 'dark:bg-[#1f1f1f] dark:border-gray-700';
  
  return (
    <div className={`${baseClasses} ${hoverClasses} ${darkClasses} ${className}`} {...props}>
      <div style={bodyStyle} className="p-4">
        {children}
      </div>
    </div>
  );
};
