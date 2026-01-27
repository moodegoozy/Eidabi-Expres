import React from 'react';
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react';

interface AlertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  confirmText?: string;
}

const AlertDialog: React.FC<AlertDialogProps> = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  confirmText = 'حسناً'
}) => {
  if (!isOpen) return null;

  const configs = {
    success: {
      gradient: 'from-green-500 to-emerald-600',
      bg: 'from-green-50 to-emerald-50',
      border: 'border-green-200',
      icon: CheckCircle,
      iconColor: 'text-green-600',
      defaultTitle: 'نجح العملية'
    },
    error: {
      gradient: 'from-red-500 to-rose-600',
      bg: 'from-red-50 to-rose-50',
      border: 'border-red-200',
      icon: XCircle,
      iconColor: 'text-red-600',
      defaultTitle: 'حدث خطأ'
    },
    warning: {
      gradient: 'from-amber-500 to-orange-600',
      bg: 'from-amber-50 to-orange-50',
      border: 'border-amber-200',
      icon: AlertCircle,
      iconColor: 'text-amber-600',
      defaultTitle: 'تنبيه'
    },
    info: {
      gradient: 'from-blue-500 to-indigo-600',
      bg: 'from-blue-50 to-indigo-50',
      border: 'border-blue-200',
      icon: Info,
      iconColor: 'text-blue-600',
      defaultTitle: 'معلومة'
    }
  };

  const config = configs[type];
  const Icon = config.icon;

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
        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${config.gradient}`}></div>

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
          <div className={`w-20 h-20 bg-gradient-to-br ${config.bg} rounded-3xl flex items-center justify-center mx-auto mb-6 border-2 ${config.border}`}>
            <Icon className={`w-10 h-10 ${config.iconColor}`} strokeWidth={2.5} />
          </div>

          {/* Title */}
          {title && (
            <h3 className="text-2xl font-black text-gray-800 text-center mb-4">
              {title}
            </h3>
          )}

          {/* Message */}
          <p className="text-gray-600 text-center leading-relaxed mb-8 whitespace-pre-line font-bold">
            {message}
          </p>

          {/* Button */}
          <button
            onClick={onClose}
            className={`w-full py-4 px-6 bg-gradient-to-r ${config.gradient} text-white rounded-xl font-bold text-lg shadow-lg transition-all duration-300 hover:scale-105`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertDialog;
