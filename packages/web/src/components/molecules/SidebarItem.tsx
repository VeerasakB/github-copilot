import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface SidebarItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <li className="nav-item">
      <Link
        to={to}
        className={`flex items-center p-4 text-sm font-medium ${
          isActive 
            ? 'text-white font-bold' 
            : 'text-blue-200 hover:text-white'
        }`}
      >
        <span className={`${isActive ? 'opacity-100' : 'opacity-70'} mr-3`}>{icon}</span>
        <span>{label}</span>
      </Link>
    </li>
  );
};
