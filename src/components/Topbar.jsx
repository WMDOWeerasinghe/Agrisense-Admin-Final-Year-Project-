import { useState, useRef, useEffect } from "react";
import { FiUser, FiSettings, FiLock, FiLogOut, FiChevronDown } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

const Topbar = ({ title, subtitle }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profile, setProfile] = useState({ full_name: 'Admin User', phone: '', email: '' });
  const [editFormData, setEditFormData] = useState({ full_name: '', phone: '' });
  
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
        if (data) {
          setProfile({
            id: session.user.id,
            full_name: data.full_name || 'Admin User',
            phone: data.phone || '',
            email: session.user.email,
          });
        }
      }
    };
    fetchProfile();
  }, []);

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

  const handleEditProfileClick = () => {
    setEditFormData({ full_name: profile.full_name, phone: profile.phone });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    const { error } = await supabase.from('profiles').update({
      full_name: editFormData.full_name,
      phone: editFormData.phone
    }).eq('id', profile.id);

    if (!error) {
      setProfile(prev => ({ ...prev, ...editFormData }));
      setIsEditingProfile(false);
    } else {
      alert("Failed to update profile: " + error.message);
    }
    setSavingProfile(false);
  };

  const handleCloseModal = () => {
    setProfileModalOpen(false);
    setIsEditingProfile(false);
  };

  const avatarLetter = profile.full_name ? profile.full_name.charAt(0).toUpperCase() : 'A';

  return (
    <>
      <header className="topbar">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>

        <div className="topbar-right">
          <div className="profile-container" ref={dropdownRef}>
            <div 
              className="profile-box" 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{ cursor: 'pointer', border: 'none', background: '#f8fafc' }}
            >
              <div className="profile-avatar" style={{ background: '#1B5E20' }}>{avatarLetter}</div>
              <div>
                <h4 style={{ fontWeight: '700' }}>{profile.full_name}</h4>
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
                <button className="dropdown-item" onClick={() => navigate('/change-password')}>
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
              <button className="modal-close-btn" onClick={handleCloseModal}>
                ✕
              </button>
            </div>
            <div className="profile-modal-content" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <div className="profile-avatar" style={{ width: '64px', height: '64px', fontSize: '24px' }}>{avatarLetter}</div>
                <div>
                  {isEditingProfile ? (
                    <input 
                      type="text" 
                      value={editFormData.full_name}
                      onChange={(e) => setEditFormData({ ...editFormData, full_name: e.target.value })}
                      style={{ fontSize: '18px', color: '#111827', fontWeight: 'bold', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', width: '100%' }}
                    />
                  ) : (
                    <h3 style={{ fontSize: '18px', color: '#111827' }}>{profile.full_name}</h3>
                  )}
                  <p style={{ color: '#2E7D32', fontWeight: '500' }}>System Admin</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#6b7280' }}>Email Address</label>
                  <p style={{ fontWeight: '500' }}>{profile.email}</p>
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#6b7280' }}>Phone Number</label>
                  {isEditingProfile ? (
                    <input 
                      type="text" 
                      value={editFormData.phone}
                      onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                      style={{ fontWeight: '500', padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', width: '100%', marginTop: '4px' }}
                    />
                  ) : (
                    <p style={{ fontWeight: '500' }}>{profile.phone || 'N/A'}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer" style={{ padding: '16px 24px', borderTop: '1px solid #eef2f7' }}>
              <button className="secondary-btn" onClick={isEditingProfile ? () => setIsEditingProfile(false) : handleCloseModal}>
                {isEditingProfile ? 'Cancel' : 'Close'}
              </button>
              {isEditingProfile ? (
                <button className="primary-btn" onClick={handleSaveProfile} disabled={savingProfile}>
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              ) : (
                <button className="primary-btn" onClick={handleEditProfileClick}>
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Topbar;