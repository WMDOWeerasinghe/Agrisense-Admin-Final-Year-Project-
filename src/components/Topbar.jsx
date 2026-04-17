import { FiBell, FiLogOut, FiSearch } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

const Topbar = ({ title, subtitle }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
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
        </button>

        <div className="profile-box">
          <div className="profile-avatar">A</div>
          <div>
            <h4>Admin User</h4>
            <p>System Admin</p>
          </div>
        </div>

        <button className="icon-button" onClick={handleLogout} title="Logout">
          <FiLogOut />
        </button>
      </div>
    </header>
  );
};

export default Topbar;