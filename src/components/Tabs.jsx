import React, { useState } from 'react';

export const Tabs = ({ items, activeKey, onChange, className = '' }) => {
  const [activeTab, setActiveTab] = useState(activeKey || items[0]?.key);

  const handleTabChange = (key) => {
    setActiveTab(key);
    if (onChange) onChange(key);
  };

  const currentItem = items.find(item => item.key === (activeKey || activeTab));

  return (
    <div className={className}>
      {/* Tab Headers */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-4 overflow-x-auto">
        <div className="flex flex-wrap sm:flex-nowrap gap-2 min-w-max sm:min-w-0">
          {items.map((item) => {
            const isActive = (activeKey || activeTab) === item.key;
            return (
              <button
                key={item.key}
                onClick={() => handleTabChange(item.key)}
                className={`
                  px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors border-b-2 whitespace-nowrap
                  ${isActive
                    ? 'border-[#1890ff] text-[#1890ff] dark:border-[#177ddc] dark:text-[#177ddc]'
                    : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
                  }
                `}
              >
                <span className="flex items-center gap-1 sm:gap-2">
                  <span className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0">{item.icon}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className={`
                      px-1.5 py-0.5 text-xs rounded-full ml-1
                      ${isActive ? 'bg-[#1890ff]/20 text-[#1890ff] dark:bg-[#177ddc]/20 dark:text-[#177ddc]' : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400'}
                    `}>
                      {item.badge}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div>{currentItem?.children}</div>
    </div>
  );
};
