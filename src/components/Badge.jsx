import React from 'react';

export const Badge = ({ count, showZero = false, className = '', style = {} }) => {
  if (!showZero && count === 0) return null;

  return (
    <span
      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-medium text-white bg-[#1890ff] rounded-full ${className}`}
      style={style}
    >
      {count}
    </span>
  );
};
