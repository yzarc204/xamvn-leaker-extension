import React from 'react';

export const Switch = ({ checked, onChange, checkedChildren, unCheckedChildren, className = '', disabled = false }) => {
  return (
    <label className={`inline-flex items-center cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        disabled={disabled}
        className="sr-only"
      />
      <div className={`
        relative w-11 h-6 rounded-full transition-colors duration-200
        ${checked ? 'bg-[#52c41a]' : 'bg-gray-300 dark:bg-gray-600'}
        ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
      `}>
        <div className={`
          absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 shadow-sm
          ${checked ? 'translate-x-5' : 'translate-x-0'}
        `} />
      </div>
      {checked && checkedChildren && (
        <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">{checkedChildren}</span>
      )}
      {!checked && unCheckedChildren && (
        <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">{unCheckedChildren}</span>
      )}
    </label>
  );
};
