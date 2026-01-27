import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import WhatsAppChat from '../components/common/WhatsAppChat';

interface MainLayoutProps {
  section: 'shipping' | 'delivery' | 'employees' | 'attendance';
}

const MainLayout: React.FC<MainLayoutProps> = ({ section }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check screen size
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarCollapsed(true);
      }
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Calculate sidebar width
  const sidebarWidth = sidebarCollapsed ? 80 : 280;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-gray-100 to-slate-200" dir="rtl">
      {/* خلفية زخرفية */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-orange-100/10 to-cyan-100/10 rounded-full blur-3xl"></div>
      </div>
      
      {/* Mobile Overlay */}
      {isMobile && mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      
      <Header 
        onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        isMobile={isMobile}
      />
      
      {/* Sidebar - Desktop: Fixed, Mobile: Slide-in */}
      {!isMobile && (
        <Sidebar
          section={section}
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          isMobile={false}
        />
      )}
      
      {/* Mobile Sidebar */}
      {isMobile && (
        <div className={`
          fixed inset-y-0 right-0 z-50 transform transition-transform duration-300 ease-out
          ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}
        `}>
          <Sidebar
            section={section}
            isCollapsed={false}
            onToggle={() => setMobileMenuOpen(false)}
            isMobile={true}
          />
        </div>
      )}
      
      {/* Main Content */}
      <main 
        className="min-h-[calc(100vh-80px)] transition-all duration-300 pt-24 lg:pt-28 pb-8"
        style={{ 
          marginRight: isMobile ? 0 : sidebarWidth,
          paddingLeft: '1.5rem',
          paddingRight: '1.5rem',
        }}
      >
        <div className="max-w-full">
          <Outlet />
        </div>
      </main>

      {/* زر واتساب ويب للمراسلات */}
      <WhatsAppChat position="bottom-left" />
    </div>
  );
};

export default MainLayout;
