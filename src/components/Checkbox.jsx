import React from 'react';

export const Checkbox = ({ checked, onChange, className = '', disabled = false, ...props }) => {
  return (
    <label className={`inline-flex items-center cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="sr-only"
        {...props}
      />
      <div className={`
        relative w-5 h-5 border-2 rounded transition-all duration-200
        ${checked
          ? 'bg-[#1890ff] border-[#1890ff] dark:bg-[#177ddc] dark:border-[#177ddc]'
          : 'bg-white border-gray-300 dark:bg-[#1f1f1f] dark:border-gray-600'
        }
        ${!disabled && 'hover:border-[#1890ff] dark:hover:border-[#177ddc]'}
      `}>
        {checked && (
          <svg className="absolute top-0.5 left-0.5 w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    </label>
  );
};
