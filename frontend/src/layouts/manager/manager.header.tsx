import { Avatar } from 'primereact/avatar';
import { Menu } from 'primereact/menu';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import type { MenuItem } from 'primereact/menuitem';
import { useRef, useState, useEffect } from 'react';
import { InputText } from 'primereact/inputtext';
import { Badge } from 'primereact/badge';
import { useLayoutState } from '../../stores/admin/layout.store';
import { useAuthStore } from '../../stores/auth.store';

interface Props {
  setSidebarVisible: (visible: boolean) => void;
}

const ManagerHeader = ({ setSidebarVisible }: Props) => {
  const navigate = useNavigate();
  const menuRef = useRef<Menu>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const isSidebarCollapsed = useLayoutState(state => state.isCollapsed);
  const toggleSidebarCollapse = useLayoutState(state => state.toggleCollapsed);
  const { user } = useAuthStore();

  const menuItems: MenuItem[] = [
    {
      label: 'Profile',
      icon: 'pi pi-user',
      command: () => navigate('/profile'),
    },
    {
      label: 'Settings',
      icon: 'pi pi-cog',
      command: () => navigate('/settings'),
    },
    {
      separator: true,
    },
    {
      label: 'Logout',
      icon: 'pi pi-sign-out',
      command: () => {
        navigate('auth/login');
      },
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  return (
    <header className="bg-white shadow-md custom-header z-10">
      <div className="flex items-center justify-between px-4 lg:px-6 py-2">
        {/* Left Section */}
        <div className="flex items-center gap-3">
          <Button
            icon="pi pi-bars"
            className="p-button-text text-gray-700 lg:hidden"
            onClick={() => setSidebarVisible(true)}
          />
          <Button
            icon={isSidebarCollapsed ? 'pi pi-angle-double-right' : 'pi pi-angle-double-left'}
            className="p-button-text text-gray-700 hidden lg:block"
            onClick={toggleSidebarCollapse}
          />
          <div className="relative hidden md:block">
            <i className="pi pi-search absolute top-1/2 -translate-y-1/2 left-3 text-gray-400" />
            <InputText placeholder="Search..." className="pl-10 w-64" />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-gray-600">
            <i className="pi pi-clock"></i>
            <span className="font-semibold">{formatTime(currentTime)}</span>
          </div>

          <Button
            icon="pi pi-bell"
            className="p-button-text p-button-rounded text-gray-600 relative"
          >
            <Badge value="4" severity="danger" className="absolute top-0 right-0" />
          </Button>

          <Button icon="pi pi-cog" className="p-button-text p-button-rounded text-gray-600" />

          <div className="w-px h-6 bg-gray-300 mx-2"></div>

          <Avatar
            image={user?.avatar || '/src/assets/images/default-avatar.png'}
            shape="circle"
            className="cursor-pointer"
            onClick={event => menuRef.current?.toggle(event)}
          />
          <Menu ref={menuRef} model={menuItems} popup className="mt-2" />
        </div>
      </div>
    </header>
  );
};

export default ManagerHeader;
