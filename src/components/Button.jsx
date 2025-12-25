import React from 'react';

export const Button = ({
  children,
  type = 'default',
  size = 'default',
  icon,
  onClick,
  disabled = false,
  loading = false,
  className = '',
  htmlType = 'button',
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium transition-all duration-200 rounded focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const typeClasses = {
    default: 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 focus:ring-gray-500',
    primary: 'bg-[#1890ff] border border-[#1890ff] text-white hover:bg-[#40a9ff] hover:border-[#40a9ff] focus:ring-[#1890ff]',
    danger: 'bg-[#ff4d4f] border border-[#ff4d4f] text-white hover:bg-[#ff7875] hover:border-[#ff7875] focus:ring-[#ff4d4f]',
  };

  const sizeClasses = {
    small: 'px-3 py-1.5 text-sm h-8',
    default: 'px-4 py-2 text-sm h-9',
    large: 'px-5 py-2.5 text-base h-10',
  };

  const darkModeClasses = {
    default: 'dark:bg-[#1f1f1f] dark:border-gray-600 dark:text-gray-200 dark:hover:bg-[#262626] dark:hover:border-gray-500',
    primary: 'dark:bg-[#177ddc] dark:border-[#177ddc] dark:hover:bg-[#1890ff]',
    danger: 'dark:bg-[#ff7875] dark:border-[#ff7875] dark:hover:bg-[#ff4d4f]',
  };

  const classes = `${baseClasses} ${typeClasses[type]} ${sizeClasses[size]} ${darkModeClasses[type]} ${className}`;

  return (
    <button
      type={htmlType}
      className={classes}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {icon && <span className={children ? 'mr-2' : ''}>{icon}</span>}
      {children}
    </button>
  );
};
