import { HiOutlineNewspaper } from "react-icons/hi2";
import { PiLeafLight } from "react-icons/pi";
import { MdOutlineSick } from "react-icons/md";
import { FiUsers } from "react-icons/fi";

const StatCard = ({ title, value, icon, change }) => {
  const iconMap = {
    news: <HiOutlineNewspaper />,
    crops: <PiLeafLight />,
    diseases: <MdOutlineSick />,
    users: <FiUsers />,
  };

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div>
          <p className="stat-label">{title}</p>
          <h3 className="stat-value">{value}</h3>
        </div>
        <div className="stat-icon">{iconMap[icon]}</div>
      </div>

      <div className="stat-footer">
        <span className="positive-text">{change}</span>
        <span>this month</span>
      </div>
    </div>
  );
};

export default StatCard;