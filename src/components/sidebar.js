import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sidebar as ProSidebar,
  Menu,
  MenuItem,
  ProSidebarProvider
} from 'react-pro-sidebar';
import '../styles/sidebar.css';

const Sidebar = ({ width }) => {
  const navigate = useNavigate();

const logout = () => {
  localStorage.clear();
  navigate("/");
};

  return (
    <ProSidebarProvider>
      <div style={{ height: '100vh', width: `${width}px`, display: 'flex' }}>
        <ProSidebar
          backgroundColor="#334155"
          className="custom-sidebar"
          style={{ width: `${width}px`, minWidth: `${width}px`, maxWidth: `${width}px` }}
        >
          <Menu>
            <MenuItem onClick={() => navigate('/dashboard')}>HISTORY</MenuItem>
            <MenuItem onClick={() => navigate('/lost')}>REPORT ITEM LOST</MenuItem>
            <MenuItem onClick={() => navigate('/found')}>REPORT ITEM FOUND</MenuItem>
            <MenuItem onClick={logout}>LOGOUT</MenuItem>
          </Menu>
        </ProSidebar>
      </div>
    </ProSidebarProvider>
  );
};

export default Sidebar;
