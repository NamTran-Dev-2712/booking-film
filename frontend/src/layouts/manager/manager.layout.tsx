import { Outlet } from 'react-router-dom';
import { Sidebar } from 'primereact/sidebar';
import { useState, useEffect } from 'react';
import ManagerHeader from './manager.header';
import ManagerSidebar from './manager.sidebar';
import { useLayoutState } from '../../stores/admin/layout.store';

const ManagerLayout = () => {
  const [sidebarVisible, setSidebarVisible] = useState(false); // For mobile
  const setCollapsed = useLayoutState(state => state.setCollapsed);
  const isSidebarCollapsed = useLayoutState(state => state.isCollapsed);

  // Effect to handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setCollapsed(false);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial check
    return () => window.removeEventListener('resize', handleResize);
  }, [setCollapsed]);

  const sidebarWidth = isSidebarCollapsed ? 'w-20' : 'w-72';
  const mainContentMargin = isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-72';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Sidebar */}
      <Sidebar
        visible={sidebarVisible}
        onHide={() => setSidebarVisible(false)}
        className="w-72 lg:hidden bg-[#0f172a] text-white p-0"
        position="left"
        showCloseIcon={false}
      >
        <ManagerSidebar setSidebarVisible={setSidebarVisible} />
      </Sidebar>

      {/* Desktop Sidebar */}
      <div
        className={`hidden lg:block fixed top-0 left-0 h-full z-20 bg-[#0f172a] text-white transition-all duration-300 ${sidebarWidth}`}
      >
        <ManagerSidebar setSidebarVisible={setSidebarVisible} />
      </div>

      {/* Main Content */}
      <div className={`flex flex-col flex-1 transition-all duration-300 ${mainContentMargin}`}>
        <ManagerHeader setSidebarVisible={setSidebarVisible} />
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default ManagerLayout;
