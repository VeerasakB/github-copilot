import React from 'react';
import { MagnifyingGlassIcon, BellIcon, EnvelopeIcon } from '@heroicons/react/24/outline';

export const TopBar: React.FC = () => {
  return (
    <nav className="bg-white topbar mb-4 static shadow h-16 w-full flex items-center justify-between px-6 z-10">
      {/* Search (Mobile hidden, desktop show) */}
      <form className="hidden sm:flex items-center max-w-sm w-full">
        <div className="relative w-full">
          <input
            type="text"
            className="w-full bg-gray-100 border-0 rounded-md py-2 px-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            placeholder="Search for..."
            aria-label="Search"
          />
          <button className="absolute right-0 top-0 h-full px-3 py-2 bg-indigo-600 rounded-r-md text-white hover:bg-indigo-700">
            <MagnifyingGlassIcon className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Topbar Navbar */}
      <ul className="flex items-center space-x-4">
        
        {/* Alerts Center */}
        <li className="relative">
          <button className="text-gray-400 hover:text-gray-600 relative">
            <BellIcon className="h-6 w-6" />
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded px-1">
              3+
            </span>
          </button>
        </li>

        {/* Messages Center */}
        <li className="relative">
          <button className="text-gray-400 hover:text-gray-600 relative">
            <EnvelopeIcon className="h-6 w-6" />
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded px-1">
              7
            </span>
          </button>
        </li>

        <div className="h-8 border-l border-gray-300 mx-2"></div>

        {/* User Info */}
        <li className="flex items-center cursor-pointer">
          <span className="mr-2 text-gray-600 text-sm font-medium hidden lg:inline">Douglas McGee</span>
          <img
            className="h-8 w-8 rounded-full"
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
            alt="Profile"
          />
        </li>
      </ul>
    </nav>
  );
};
