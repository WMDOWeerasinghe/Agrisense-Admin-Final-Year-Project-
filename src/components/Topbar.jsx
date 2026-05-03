import { useState, useRef, useEffect } from "react";
import { FiBell, FiSearch, FiUser, FiSettings, FiLock, FiLogOut, FiChevronDown } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

const Topbar = ({ title, subtitle }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <>
      <header className="topbar">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>

        <div className="topbar-right">
          <div className="search-box">
            <FiSearch />
            <input type="text" placeholder="Search here..." />
          </div>

          <button className="icon-button">
            <FiBell />
            <span className="notification-badge">3</span>
          </button>

          <div className="profile-container" ref={dropdownRef}>
            <div 
              className="profile-box" 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{ cursor: 'pointer', border: 'none', background: '#f8fafc' }}
            >
              <div className="profile-avatar" style={{ background: '#1B5E20' }}>A</div>
              <div>
                <h4 style={{ fontWeight: '700' }}>Admin User</h4>
                <p style={{ fontSize: '11px' }}>System Admin</p>
              </div>
              <FiChevronDown style={{ marginLeft: '4px', color: '#64748b' }} />
            </div>

            {dropdownOpen && (
              <div className="profile-dropdown">
                <button className="dropdown-item" onClick={() => { setProfileModalOpen(true); setDropdownOpen(false); }}>
                  <FiUser className="dropdown-icon" /> Profile
                </button>
                <button className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                  <FiSettings className="dropdown-icon" /> Settings
                </button>
                <button className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                  <FiLock className="dropdown-icon" /> Change Password
                </button>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item text-danger" onClick={handleLogout}>
                  <FiLogOut className="dropdown-icon" /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {profileModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Admin Profile</h3>
              <button className="modal-close-btn" onClick={() => setProfileModalOpen(false)}>
                ✕
              </button>
            </div>
            <div className="profile-modal-content" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <div className="profile-avatar" style={{ width: '64px', height: '64px', fontSize: '24px' }}>A</div>
                <div>
                  <h3 style={{ fontSize: '18px', color: '#111827' }}>Admin User</h3>
                  <p style={{ color: '#2E7D32', fontWeight: '500' }}>System Admin</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#6b7280' }}>Email Address</label>
                  <p style={{ fontWeight: '500' }}>admin@agrisense.com</p>
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#6b7280' }}>Phone Number</label>
                  <p style={{ fontWeight: '500' }}>+94 71 234 5678</p>
                </div>
              </div>
            </div>
            <div className="modal-footer" style={{ padding: '16px 24px', borderTop: '1px solid #eef2f7' }}>
              <button className="secondary-btn" onClick={() => setProfileModalOpen(false)}>Close</button>
              <button className="primary-btn">Edit Profile</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Topbar;