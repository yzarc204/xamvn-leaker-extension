import React, { useEffect } from 'react';
import { Button } from './Button';

export const Modal = ({
  open,
  onCancel,
  children,
  title,
  footer = null,
  width = 520,
  centered = false,
  className = '',
  ...props
}) => {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4"
      onClick={onCancel}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" />
      
      {/* Modal */}
      <div
        className={`relative z-[1001] bg-white rounded-lg shadow-xl w-full max-w-[95vw] max-h-[90vh] overflow-auto dark:bg-[#1f1f1f] ${className}`}
        style={{ width: typeof width === 'number' ? `${width}px` : width, maxWidth: typeof width === 'number' ? `${width}px` : width }}
        onClick={(e) => e.stopPropagation()}
        {...props}
      >
        {/* Header */}
        {title && (
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
          </div>
        )}
        
        {/* Close button */}
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors backdrop-blur-sm z-10"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Body */}
        <div className="p-6">{children}</div>

        {/* Footer */}
        {footer !== null && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
            {footer || (
              <>
                <Button onClick={onCancel}>Cancel</Button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
