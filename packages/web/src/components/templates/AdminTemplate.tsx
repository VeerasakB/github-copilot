import React from 'react';
import { Sidebar } from '../organisms/Sidebar';
import { TopBar } from '../organisms/TopBar';

interface AdminTemplateProps {
  children: React.ReactNode;
}

export const AdminTemplate: React.FC<AdminTemplateProps> = ({ children }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Sidebar - Fixed width */}
      <Sidebar />
      
      {/* Content Wrapper */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          <TopBar />
          
          <div className="container mx-auto px-6 pb-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
