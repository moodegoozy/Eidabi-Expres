import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, ExternalLink, Move } from 'lucide-react';

interface WhatsAppChatProps {
  position?: 'bottom-right' | 'bottom-left'; // موقع الزر الافتراضي
}

const WhatsAppChat: React.FC<WhatsAppChatProps> = ({
  position = 'bottom-left' // RTL فالأفضل يسار
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [buttonPosition, setButtonPosition] = useState({ x: 0, y: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });

  // تحميل الموقع المحفوظ من localStorage
  useEffect(() => {
    const savedPosition = localStorage.getItem('whatsapp-button-position');
    if (savedPosition) {
      setButtonPosition(JSON.parse(savedPosition));
    } else {
      // الموقع الافتراضي
      const defaultX = position === 'bottom-left' 
        ? window.innerWidth - 100 
        : 40;
      const defaultY = window.innerHeight - 100;
      setButtonPosition({ x: defaultX, y: defaultY });
    }
  }, [position]);

  // حفظ الموقع في localStorage
  const savePosition = (pos: { x: number; y: number }) => {
    localStorage.setItem('whatsapp-button-position', JSON.stringify(pos));
  };
  
  // رابط واتساب ويب مباشر
  const whatsappUrl = 'https://web.whatsapp.com/';

  // فتح في نافذة popup
  const handleOpenWhatsApp = () => {
    if (isDragging) return; // لا تفتح إذا كان يسحب
    
    const width = 1200;
    const height = 800;
    const left = (window.screen.width - width) / 2;
    const top = (window.screen.height - height) / 2;
    
    window.open(
      whatsappUrl,
      'WhatsAppWeb',
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes`
    );
  };

  // بداية السحب - فقط من أيقونة السحب
  const handleDragMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation(); // منع فتح المودال
    setIsDragging(true);
    dragStartPos.current = {
      x: e.clientX - buttonPosition.x,
      y: e.clientY - buttonPosition.y
    };
    e.preventDefault();
  };

  const handleDragTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    const touch = e.touches[0];
    dragStartPos.current = {
      x: touch.clientX - buttonPosition.x,
      y: touch.clientY - buttonPosition.y
    };
    e.preventDefault();
  };

  // أثناء السحب
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      const newX = e.clientX - dragStartPos.current.x;
      const newY = e.clientY - dragStartPos.current.y;
      
      // التأكد من بقاء الزر داخل الشاشة
      const maxX = window.innerWidth - 80;
      const maxY = window.innerHeight - 80;
      
      setButtonPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      });
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      
      const touch = e.touches[0];
      const newX = touch.clientX - dragStartPos.current.x;
      const newY = touch.clientY - dragStartPos.current.y;
      
      const maxX = window.innerWidth - 80;
      const maxY = window.innerHeight - 80;
      
      setButtonPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      });
    };

    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        savePosition(buttonPosition);
      }
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.addEventListener('touchmove', handleTouchMove);
      document.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, buttonPosition]);

  return (
    <>
      {/* زر الواتساب العائم - قابل للسحب */}
      <div
        className="fixed z-50 group"
        style={{
          left: `${buttonPosition.x}px`,
          top: `${buttonPosition.y}px`,
        }}
      >
        {/* الزر الرئيسي - للفتح فقط */}
        <button
          ref={buttonRef}
          onClick={() => setIsOpen(true)}
          className="relative cursor-pointer"
          aria-label="فتح واتساب ويب"
          title="اضغط للفتح"
        >
          {/* حلقات التأثير المتموجة */}
          {!isDragging && (
            <>
              <div className="absolute inset-0 rounded-full bg-green-500 opacity-20 animate-ping"></div>
              <div className="absolute inset-0 rounded-full bg-green-500 opacity-30 animate-pulse"></div>
            </>
          )}
          
          {/* الزر الرئيسي */}
          <div className={`relative w-16 h-16 lg:w-20 lg:h-20 bg-gradient-to-br from-green-500 via-green-600 to-emerald-600 rounded-full flex items-center justify-center shadow-2xl shadow-green-500/50 transition-all duration-300 ${!isDragging && 'hover:scale-110 hover:shadow-green-500/60 hover:rotate-12'} ${isDragging && 'scale-110 shadow-green-500/70'}`}>
            <MessageCircle size={32} className="text-white lg:w-10 lg:h-10" strokeWidth={2.5} />
            
            {/* نقطة الإشعار */}
            {!isDragging && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-4 border-white flex items-center justify-center animate-bounce">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            )}
          </div>

          {/* tooltip عند الـ hover */}
          {!isDragging && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-10">
              <div className="bg-gray-900 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-xl">
                💬 اضغط لفتح واتساب ويب
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-gray-900"></div>
              </div>
            </div>
          )}
        </button>

        {/* أيقونة السحب الصغيرة */}
        <div
          onMouseDown={handleDragMouseDown}
          onTouchStart={handleDragTouchStart}
          className={`absolute -bottom-2 -right-2 w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg ${isDragging ? 'cursor-grabbing scale-110' : 'cursor-grab hover:scale-110'} transition-all duration-200 border-4 border-white z-10`}
          style={{ touchAction: 'none' }}
          title="اسحب لتحريك الزر"
        >
          <Move size={18} className="text-white" strokeWidth={2.5} />
        </div>
      </div>

      {/* النافذة المنبثقة الفخمة - داخل النظام */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          {/* خلفية للإغلاق */}
          <div 
            className="absolute inset-0"
            onClick={() => setIsOpen(false)}
          ></div>

          {/* البطاقة الرئيسية */}
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-3xl shadow-2xl animate-scale-in overflow-hidden flex flex-col">
            {/* هيدر فخم */}
            <div className="relative bg-gradient-to-r from-green-600 via-green-500 to-emerald-600 p-6 text-white shadow-xl">
              <div className="absolute inset-0 bg-black/10"></div>
              <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-32 -translate-y-32 blur-3xl"></div>
              <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full translate-x-32 translate-y-32 blur-3xl"></div>
              
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-lg">
                    <MessageCircle size={32} className="text-white" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black mb-1">💬 واتساب ويب</h2>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse"></div>
                      <p className="text-green-100 text-sm font-bold">جاهز للمراسلات</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="w-12 h-12 bg-white/20 backdrop-blur-xl hover:bg-white/30 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110 hover:rotate-90"
                  aria-label="إغلاق"
                >
                  <X size={24} className="text-white" strokeWidth={3} />
                </button>
              </div>
            </div>

            {/* المحتوى */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
              {/* أيقونة كبيرة */}
              <div className="relative mb-8">
                <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full blur-3xl opacity-30 animate-pulse"></div>
                <div className="relative w-32 h-32 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-2xl">
                  <MessageCircle size={64} className="text-white" strokeWidth={2} />
                </div>
              </div>

              {/* النص */}
              <h3 className="text-3xl font-black text-gray-800 mb-4 text-center">
                مراسلة العملاء عبر واتساب 📱
              </h3>
              
              <p className="text-lg text-gray-600 font-bold mb-8 text-center max-w-2xl leading-relaxed">
                اضغط على الزر أدناه لفتح <span className="text-green-600">واتساب ويب</span> في نافذة منفصلة
                <br />
                لمراسلة عملائك بسهولة وسرعة 💚
              </p>

              {/* زر فتح واتساب */}
              <button
                onClick={handleOpenWhatsApp}
                className="group/btn relative flex items-center gap-4 px-12 py-6 bg-gradient-to-r from-green-500 via-green-600 to-emerald-600 text-white rounded-2xl font-black text-2xl shadow-2xl shadow-green-500/40 hover:shadow-green-500/60 transition-all duration-500 hover:scale-105 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 via-green-500 to-emerald-500 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute top-0 left-0 w-full h-full bg-white/20 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700 skew-x-12"></div>
                
                <MessageCircle size={32} className="relative z-10 transition-transform duration-500 group-hover/btn:rotate-12" strokeWidth={2.5} />
                <span className="relative z-10">فتح واتساب ويب</span>
                <ExternalLink size={28} className="relative z-10 transition-transform duration-500 group-hover/btn:translate-x-1" />
              </button>

              {/* معلومات إضافية */}
              <div className="mt-8 flex items-center gap-3 bg-white/80 backdrop-blur-sm px-6 py-4 rounded-2xl border-2 border-green-200 shadow-lg">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">💡</span>
                </div>
                <p className="text-sm text-gray-600 font-bold">
                  سيتم فتح واتساب ويب في نافذة منفصلة للحصول على أفضل تجربة
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default WhatsAppChat;
