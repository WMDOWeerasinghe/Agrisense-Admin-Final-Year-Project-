import { FiBell, FiSearch } from "react-icons/fi";

const Topbar = ({ title, subtitle }) => {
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
      </div>
    </header>
  );
};

export default Topbar;