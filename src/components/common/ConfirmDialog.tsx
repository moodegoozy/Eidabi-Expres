import React from 'react';
import { AlertCircle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'تأكيد',
  cancelText = 'إلغاء',
  type = 'warning'
}) => {
  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const colors = {
    danger: {
      gradient: 'from-red-500 to-rose-600',
      bg: 'from-red-50 to-rose-50',
      border: 'border-red-200',
      icon: 'text-red-600',
      button: 'from-red-500 to-rose-600 hover:shadow-red-500/30'
    },
    warning: {
      gradient: 'from-amber-500 to-orange-600',
      bg: 'from-amber-50 to-orange-50',
      border: 'border-amber-200',
      icon: 'text-amber-600',
      button: 'from-amber-500 to-orange-600 hover:shadow-amber-500/30'
    },
    info: {
      gradient: 'from-blue-500 to-indigo-600',
      bg: 'from-blue-50 to-indigo-50',
      border: 'border-blue-200',
      icon: 'text-blue-600',
      button: 'from-blue-500 to-indigo-600 hover:shadow-blue-500/30'
    }
  };

  const color = colors[type];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in" dir="rtl">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Dialog */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-scale-in">
        {/* Top Gradient Line */}
        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${color.gradient}`}></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-colors duration-300 z-10"
        >
          <X size={20} className="text-gray-600" />
        </button>

        {/* Content */}
        <div className="p-8">
          {/* Icon */}
          <div className={`w-20 h-20 bg-gradient-to-br ${color.bg} rounded-3xl flex items-center justify-center mx-auto mb-6 border-2 ${color.border}`}>
            <AlertCircle className={`w-10 h-10 ${color.icon}`} strokeWidth={2.5} />
          </div>

          {/* Title */}
          <h3 className="text-2xl font-black text-gray-800 text-center mb-4">
            {title}
          </h3>

          {/* Message */}
          <p className="text-gray-600 text-center leading-relaxed mb-8 whitespace-pre-line">
            {message}
          </p>

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 py-4 px-6 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold text-lg transition-all duration-300 hover:scale-105"
            >
              {cancelText}
            </button>
            <button
              onClick={handleConfirm}
              className={`flex-1 py-4 px-6 bg-gradient-to-r ${color.button} text-white rounded-xl font-bold text-lg shadow-lg transition-all duration-300 hover:scale-105`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
