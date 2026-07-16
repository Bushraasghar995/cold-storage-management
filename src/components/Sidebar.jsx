import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { RiDashboardLine, RiUserSharedLine, RiPlantLine, RiLogoutBoxRLine } from 'react-icons/ri';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: <RiDashboardLine size={22} /> },
    { id: 'customers', label: 'Customers', path: '/customers', icon: <RiUserSharedLine size={22} /> },
    { id: 'varieties', label: 'Potato Varieties', path: '/varieties', icon: <RiPlantLine size={22} /> },
  ];

  return (
    <div className="w-64 bg-slate-950 text-white min-h-screen flex flex-col shadow-xl fixed left-0 top-0 z-50">
      {/* Brand Logo / Name */}
      <div className="p-6 border-b border-slate-900 flex items-center gap-3">
        <span className="text-2xl">🥔</span>
        <h1 className="text-xl font-bold tracking-wide text-blue-400">ColdStorage MS</h1>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-2 mt-4">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 text-left font-medium ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Logout Button Section */}
      <div className="p-4 border-t border-slate-900 bg-slate-950">
        <button 
          onClick={() => navigate('/login')}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-slate-400 hover:bg-rose-950/30 hover:text-rose-400 transition-all duration-200 font-medium text-left"
        >
          <RiLogoutBoxRLine size={22} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;