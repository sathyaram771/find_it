import React, { useState, useRef } from 'react';
import Component1 from "./components/header";
import Sidebar from "./components/sidebar";
import './styles/home.css';

function Home() {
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

        <div
          className="home-wrapper"
          style={{ marginLeft: `${sidebarWidth}px` }}
        >
          <div className="hero">
            <h1>Your lost items deserve a second chance.</h1>
            <p>
              FIND IT connects people who lose things with people who find them —
              securely, instantly, and transparently.
            </p>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <h3>🔍 Smart Matching</h3>
              <p>
                Our system automatically matches lost and found items using
                description, location, and time — reducing manual effort.
              </p>
            </div>

            <div className="feature-card">
              <h3>🤝 Community Powered</h3>
              <p>
                Every user contributes to the network. One post can help someone
                recover something priceless.
              </p>
            </div>

            <div className="feature-card">
              <h3>⚡ Real-time Updates</h3>
              <p>
                Status changes reflect instantly. When a case is closed,
                everyone involved knows — no refresh needed.
              </p>
            </div>
          </div>

          <div className="home-footer-note">
            Use the sidebar to report a lost item or help return one.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
