import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showShadow?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = 'md', className = '', showShadow = true }) => {
  const sizeMap = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14',
    lg: 'w-20 h-20',
    xl: 'w-28 h-28'
  };

  return (
    <div className={`relative ${sizeMap[size]} ${className}`}>
      {/* تأثير الوهج الخلفي */}
      {showShadow && (
        <>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/30 to-teal-600/30 rounded-2xl blur-xl animate-pulse"></div>
          <div className="absolute inset-0 bg-emerald-500/20 rounded-2xl blur-lg"></div>
        </>
      )}
      
      {/* إطار الشعار */}
      <div className="relative w-full h-full rounded-2xl overflow-hidden bg-white/5 backdrop-blur-sm border border-white/10 shadow-2xl">
        {/* الصورة */}
        <img 
          src="/logo.jpeg" 
          alt="نهج ستار" 
          className="w-full h-full object-contain p-1 transition-transform duration-300 hover:scale-110"
        />
        
        {/* طبقة لمعان */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none"></div>
      </div>
    </div>
  );
};

export default Logo;
