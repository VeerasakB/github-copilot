import React from 'react';
import { SidebarItem } from '../molecules/SidebarItem';
import { 
  HomeIcon, 
  CreditCardIcon, 
  TagIcon, 
  ChartBarIcon,
} from '@heroicons/react/24/solid';

export const Sidebar: React.FC = () => {
  return (
    <ul className="navbar-nav bg-indigo-700 w-64 min-h-screen flex flex-col pt-4 pb-8 transition-all duration-300 ease-in-out">
      {/* Brand */}
      <a className="sidebar-brand flex items-center justify-center py-4 px-6 text-white text-xl font-bold mb-4" href="/">
        <div className="sidebar-brand-icon rotate-n-15 mr-2">
          💰
        </div>
        <div className="sidebar-brand-text">SB Admin 2</div>
      </a>

      {/* Divider */}
      <hr className="border-t border-white/20 mx-4 mb-4" />
      
      {/* Heading */}
      <div className="text-xs font-bold text-white/40 uppercase px-6 mb-2">
        เมนูหลัก
      </div>

      <SidebarItem to="/" icon={<HomeIcon className="h-5 w-5" />} label="แดชบอร์ด" />
      <SidebarItem to="/accounts" icon={<CreditCardIcon className="h-5 w-5" />} label="บัญชี" />
      <SidebarItem to="/categories" icon={<TagIcon className="h-5 w-5" />} label="หมวดหมู่" />
      <SidebarItem to="/reports" icon={<ChartBarIcon className="h-5 w-5" />} label="รายงาน" />
      
      {/* Divider */}
      <hr className="border-t border-white/20 mx-4 my-4" />
    </ul>
  );
};
