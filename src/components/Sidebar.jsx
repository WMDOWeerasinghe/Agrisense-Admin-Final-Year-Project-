import { NavLink, useNavigate } from "react-router-dom";
import { GoHome } from "react-icons/go";
import { HiOutlineNewspaper } from "react-icons/hi2";
import { PiLeafLight } from "react-icons/pi";
import { MdOutlineSick } from "react-icons/md";
import { FiPhoneCall, FiUsers, FiLogOut, FiList } from "react-icons/fi";
import { GiWheat } from "react-icons/gi";
import { supabase } from "../lib/supabase";
import { BsStars } from "react-icons/bs";
import logoImg from "../assets/logo.png";

const Sidebar = () => {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/", icon: <GoHome /> },
    { name: "News", path: "/news", icon: <HiOutlineNewspaper /> },
    { name: "Crops", path: "/crops", icon: <PiLeafLight /> },
    { name: "Growing Steps", path: "/growing-steps", icon: <FiList /> },
    { name: "Farming Guide", path: "/farming-guide", icon: <BsStars /> },
    { name: "Diseases", path: "/diseases", icon: <MdOutlineSick /> },
    { name: "Contacts", path: "/contacts", icon: <FiPhoneCall /> },
    { name: "Users", path: "/users", icon: <FiUsers /> },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-brand" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src={logoImg} alt="AgriSense Logo" style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '50%', background: '#fff', padding: '2px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }} />
          <div>
            <h2>AgriSense</h2>
            <p>Admin Panel</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button className="sidebar-logout-btn" onClick={handleLogout}>
          <span className="sidebar-link-icon">
            <FiLogOut />
          </span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;