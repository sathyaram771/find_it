import React, { useState, useRef } from 'react';
import Component1 from "./components/component1";
import Sidebar from "./components/sidebar";
import { useNavigate } from 'react-router-dom';
import './styles/home.css';

function Home() {
  const navigate = useNavigate();
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const isResizing = useRef(false);

  const startResize = () => { isResizing.current = true; };
  const stopResize = () => { isResizing.current = false; };
  const onResize = (e) => {
    if (isResizing.current) {
      const newWidth = Math.max(180, Math.min(400, e.clientX));
      setSidebarWidth(newWidth);
    }
  };

  return (
    <div onMouseMove={onResize} onMouseUp={stopResize}>
      <Component1 title="FIND IT" />
      <div className="layout">
        <Sidebar width={sidebarWidth} />
        <div
          className="resizer"
          onMouseDown={startResize}
          style={{ left: `${sidebarWidth}px` }}
        />
        <div className="home-wrapper" style={{ marginLeft: `${sidebarWidth}px` }}>
          <p className="home-text">You can have a chance of getting your things back!</p>
          <div className="button-row">
            <button onClick={() => navigate('/lost')}>ITEM LOST</button>
            <button onClick={() => navigate('/found')}>ITEM FOUND</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
