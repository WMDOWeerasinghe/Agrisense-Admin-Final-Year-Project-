import { HiOutlineNewspaper } from "react-icons/hi2";
import { PiLeafLight, PiTrendUp, PiTrendDown } from "react-icons/pi";
import { MdOutlineSick } from "react-icons/md";
import { FiUsers } from "react-icons/fi";

const StatCard = ({ title, value, icon, change, isPositive, sparklineData }) => {
  const iconMap = {
    news: <HiOutlineNewspaper />,
    crops: <PiLeafLight />,
    diseases: <MdOutlineSick />,
    users: <FiUsers />,
  };

  // Generate simple sparkline path
  const generatePath = (data) => {
    if (!data || data.length === 0) return "";
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const step = 100 / (data.length - 1);
    
    return data.map((point, index) => {
      const x = index * step;
      const y = 40 - ((point - min) / range) * 30; // 40 height, 10 padding
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  return (
    <div className="stat-card" style={{ display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      <div className="stat-card-top" style={{ zIndex: 1 }}>
        <div>
          <p className="stat-label" style={{ fontWeight: '500' }}>{title}</p>
          <h3 className="stat-value">{value}</h3>
        </div>
        <div className="stat-icon" style={{ background: isPositive ? '#e9f7ef' : '#fef2f2', color: isPositive ? '#2E7D32' : '#dc2626' }}>
          {iconMap[icon]}
        </div>
      </div>

      <div className="stat-footer" style={{ zIndex: 1, marginTop: '24px' }}>
        <span style={{ 
          color: isPositive ? '#16a34a' : '#dc2626', 
          fontWeight: '600', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '4px' 
        }}>
          {isPositive ? <PiTrendUp /> : <PiTrendDown />}
          {change}
        </span>
        <span style={{ color: '#9ca3af', fontSize: '12px' }}>vs last month</span>
      </div>

      {sparklineData && (
        <svg 
          width="100%" 
          height="50" 
          viewBox="0 0 100 40" 
          preserveAspectRatio="none"
          style={{ position: 'absolute', bottom: 0, left: 0, opacity: 0.2, zIndex: 0 }}
        >
          <path 
            d={generatePath(sparklineData)} 
            fill="none" 
            stroke={isPositive ? '#2E7D32' : '#dc2626'} 
            strokeWidth="3" 
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
    </div>
  );
};

export default StatCard;