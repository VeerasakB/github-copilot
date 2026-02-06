import React from 'react';
import { Outlet } from 'react-router-dom';
import { AdminTemplate } from './templates/AdminTemplate';

export const Layout: React.FC = () => {
  return (
    <AdminTemplate>
      <Outlet />
    </AdminTemplate>
  );
};
