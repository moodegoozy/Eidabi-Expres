import { type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md'
}) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        {/* Backdrop - فخم مع blur */}
        <div
          className="fixed inset-0 bg-gradient-to-br from-gray-900/80 via-purple-900/40 to-blue-900/60 backdrop-blur-md transition-opacity animate-fade-in"
          onClick={onClose}
        />

        {/* Modal - فخم جداً */}
        <div
          className={`relative bg-white rounded-3xl shadow-2xl w-full ${sizeClasses[size]} transform transition-all animate-[slideUp_0.5s_ease-out] overflow-hidden`}
        >
          {/* Gradient Border Top */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
          
          {/* Decorative Background */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-gradient-to-br from-pink-400/20 to-orange-400/20 rounded-full blur-3xl"></div>

          {/* Header - فخم */}
          <div className="relative flex items-center justify-between px-8 py-6 border-b border-gray-100 bg-gradient-to-br from-gray-50/80 via-white/80 to-blue-50/50 backdrop-blur-sm">
            <h3 className="text-2xl font-black bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent">
              {title}
            </h3>
            <button
              onClick={onClose}
              className="group p-2.5 text-gray-400 hover:text-gray-900 rounded-2xl hover:bg-gradient-to-br hover:from-gray-100 hover:to-gray-200 transition-all duration-300 hover:rotate-90 hover:scale-110"
            >
              <X size={24} className="transition-transform duration-300" />
            </button>
          </div>

          {/* Content - مع تأثير فخم */}
          <div className="relative p-8 max-h-[70vh] overflow-y-auto">
            {/* Scrollbar styling inline */}
            <style>{`
              .p-8::-webkit-scrollbar {
                width: 8px;
              }
              .p-8::-webkit-scrollbar-track {
                background: #f3f4f6;
                border-radius: 9999px;
              }
              .p-8::-webkit-scrollbar-thumb {
                background: linear-gradient(to bottom, #3b82f6, #8b5cf6);
                border-radius: 9999px;
              }
            `}</style>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
