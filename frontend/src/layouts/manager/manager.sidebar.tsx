import { Image } from 'primereact/image';
import { PanelMenu } from 'primereact/panelmenu';
import { useNavigate } from 'react-router-dom';
import type { MenuItem } from 'primereact/menuitem';
import '../../styles/panelmenu-custom.css';
import { Avatar } from 'primereact/avatar';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { useRef, useState } from 'react';
import { useLayoutState } from '../../stores/admin/layout.store';
import { useAuthStore } from '../../stores/auth.store';
import { authService } from '../../services/auth/auth.service';

interface Props {
  setSidebarVisible: (visible: boolean) => void;
}

const ManagerSidebar = ({ setSidebarVisible }: Props) => {
  const navigate = useNavigate();
  const menuRef = useRef<Menu>(null);
  const [popupMenuItems, setPopupMenuItems] = useState<MenuItem[] | undefined>(undefined);
  const isCollapsed = useLayoutState(state => state.isCollapsed);
  const { user } = useAuthStore();

  const handleCollapsedMenuClick = (event: React.MouseEvent, item: MenuItem) => {
    if (item.items && item.items.length > 0) {
      // Type assertion to fix the TypeScript error
      setPopupMenuItems(item.items as MenuItem[]);
      menuRef.current?.toggle(event);
    } else if (item.command) {
      item.command({ originalEvent: event, item: item });
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    navigate('/');
  };

  const sidebarMenuItems: MenuItem[] = [
    {
      label: 'Statistic',
      icon: 'pi pi-money-bill',
      command: () => {
        navigate('/manager/statistic');
        setSidebarVisible(false);
      },
    },
    {
      label: 'Theater',
      icon: 'pi pi-building',
      items: [
        {
          label: 'Theater List',
          icon: 'pi pi-list',
          command: () => {
            navigate('/manager/theaters');
            setSidebarVisible(false);
          },
        },
        {
          label: 'Create Theater',
          icon: 'pi pi-plus-circle',
          command: () => {
            navigate('/manager/theaters/create');
            setSidebarVisible(false);
          },
        },
      ],
    },
    {
      label: 'Calendar',
      icon: 'pi pi-calendar',
      items: [
        {
          label: 'Schedules',
          icon: 'pi pi-list',
          command: () => {
            navigate('/manager/schedules');
            setSidebarVisible(false);
          },
        },
        {
          label: 'Create Schedule',
          icon: 'pi pi-plus-circle',
          command: () => {
            navigate('/manager/schedules/create');
            setSidebarVisible(false);
          },
        },
      ],
    },
    {
      label: 'Snack',
      icon: 'pi pi-shopping-cart',
      items: [
        {
          label: 'Snacks List',
          icon: 'pi pi-list',
          command: () => {
            navigate('/manager/snacks');
            setSidebarVisible(false);
          },
        },
      ],
    },
    {
      label: 'Ticket',
      icon: 'pi pi-ticket',
      items: [
        {
          label: 'Tickets List',
          icon: 'pi pi-ticket',
          command: () => {
            navigate('/manager/ticket');
            setSidebarVisible(false);
          },
        },
        {
          label: 'Create Ticket',
          icon: 'pi pi-plus-circle',
          command: () => {
            navigate('/manager/ticket/create');
            setSidebarVisible(false);
          },
        },
      ],
    },
    {
      label: 'Transaction',
      icon: 'pi pi-ticket',
      command: () => {
        navigate('/manager/transactions');
        setSidebarVisible(false);
      },
    },
  ];

  return (
    <div className="h-full flex flex-col bg-[#0f172a] text-white overflow-hidden">
      {/* Logo */}
      <div
        className={`flex items-center p-4 border-b border-gray-800/50 ${
          isCollapsed ? 'justify-center' : 'justify-start'
        }`}
      >
        <Image
          src="/src/assets/images/logo.png"
          alt="Eagle Cinema Logo"
          width={isCollapsed ? '40' : '50'}
          className="transform transition-all duration-300 hover:scale-110"
        />
        {!isCollapsed && (
          <h1 className="text-2xl font-bold tracking-tight ml-3 whitespace-nowrap">Eagle Cinema</h1>
        )}
      </div>

      {/* User Profile */}
      <div
        className={`p-4 flex items-center gap-3 border-b border-gray-800/50 cursor-pointer hover:bg-gray-800/50 transition-colors duration-200 ${
          isCollapsed ? 'justify-center' : ''
        }`}
        onClick={() => navigate('/profile')}
      >
        <Avatar
          image={user?.avatar || '/src/assets/images/default-avatar.png'}
          shape="circle"
          size="large"
          className="user-avatar transition-all duration-300"
        />
        {!isCollapsed && (
          <div className="whitespace-nowrap">
            <div className="font-semibold text-white">{user?.full_name}</div>
            <div className="text-sm text-gray-400">{user?.role}</div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto p-3">
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2">
            <Menu ref={menuRef} model={popupMenuItems} popup className="sidebar-popup-menu" />
            {sidebarMenuItems.map((item, index) => (
              <div key={index}>
                <Button
                  icon={item.icon}
                  className={`collapsed-menu-item-${index} p-button-secondary p-button-text w-12 h-12`}
                  onClick={e => handleCollapsedMenuClick(e, item)}
                />
              </div>
            ))}
          </div>
        ) : (
          <>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">
              Dashboard
            </h2>
            <PanelMenu model={sidebarMenuItems} className="custom-sidebar-panelmenu" />
          </>
        )}
      </div>

      {/* Footer logout */}
      <div className="p-4 mt-auto border-t border-gray-800/50">
        <Button
          icon="pi pi-sign-out"
          className="w-full p-button-secondary p-button-text text-red-500"
          onClick={handleLogout}
        />
      </div>
    </div>
  );
};

export default ManagerSidebar;
