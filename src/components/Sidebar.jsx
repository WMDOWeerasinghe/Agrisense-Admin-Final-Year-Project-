import { NavLink } from "react-router-dom";
import { GoHome } from "react-icons/go";
import { HiOutlineNewspaper } from "react-icons/hi2";
import { PiLeafLight } from "react-icons/pi";
import { MdOutlineSick } from "react-icons/md";
import { FiPhoneCall, FiUsers } from "react-icons/fi";
import { GiWheat } from "react-icons/gi";

const Sidebar = () => {
  const menuItems = [
    { name: "Dashboard", path: "/", icon: <GoHome /> },
    { name: "News", path: "/news", icon: <HiOutlineNewspaper /> },
    { name: "Crops", path: "/crops", icon: <PiLeafLight /> },
    { name: "Diseases", path: "/diseases", icon: <MdOutlineSick /> },
    { name: "Contacts", path: "/contacts", icon: <FiPhoneCall /> },
    { name: "Users", path: "/users", icon: <FiUsers /> },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <GiWheat />
        </div>
        <div>
          <h2>Agrisense</h2>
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
    </aside>
  );
};

export default Sidebar;