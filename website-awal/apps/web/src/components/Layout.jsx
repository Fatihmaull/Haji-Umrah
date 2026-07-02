import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import ModernSidebar from '@/components/ModernSidebar.jsx';
import { Menu } from 'lucide-react';

const Layout = ({ children }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[hsl(var(--background))] font-sans overflow-hidden w-full">
      <ModernSidebar 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
      />
      
      <div className="flex-1 flex flex-col overflow-hidden relative w-full">
        {/* Floating Mobile Toggle - Ensures sidebar remains functional on smaller screens without a header */}
        <button 
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden absolute top-4 left-4 z-40 p-2 bg-white/90 backdrop-blur border border-[hsl(var(--border))] rounded-lg shadow-sm text-[hsl(var(--primary))] hover:bg-white transition-colors"
          aria-label="Open Sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>
        
        {/* Main Content Area - Extends full width and height without header spacing */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar scroll-smooth w-full">
          <div className="lg:mt-0 mt-12">
             {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;