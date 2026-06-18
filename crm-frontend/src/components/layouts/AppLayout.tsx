import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../shared/Sidebar';
import Header from '../shared/Header';

export default function AppLayout() {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-[var(--bg-page)] text-[var(--text-primary)] overflow-hidden font-sans selection:bg-burgundy-600/30">
      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} toggle={() => setSidebarOpen(!isSidebarOpen)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        <Header toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative custom-scrollbar">
          {/* Content Wrapper with consistent padding and max-width for better readability */}
          <div className="max-w-[1600px] mx-auto p-6 sm:p-8 lg:p-12 animate-in fade-in duration-700">
             <Outlet />
          </div>
          
          {/* Decorative Bottom Glow */}
          <div className="fixed bottom-0 right-0 w-[500px] h-[300px] bg-burgundy-900/5 blur-[120px] rounded-full pointer-events-none -z-10" />
        </main>
      </div>
    </div>
  );
}
