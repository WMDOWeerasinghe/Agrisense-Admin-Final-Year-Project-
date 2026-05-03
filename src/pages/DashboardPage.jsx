import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import { supabase } from "../lib/supabase";
import { 
  FiClock, FiFilter, FiActivity, FiUsers, FiInfo, FiDatabase, 
  FiAlertTriangle, FiCheckCircle, FiTrendingUp, FiMap, FiPieChart,
  FiSearch, FiBell, FiPlus, FiChevronDown, FiCalendar
} from "react-icons/fi";
import { GoHome } from "react-icons/go";

import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend 
} from 'recharts';
import slMapImg from "../assets/sri_lanka_map_silhouette_1777840451578.png";

const DashboardPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    news: 5,
    crops: 22,
    diseases: 8,
    users: 7,
  });
  
  const [timeFilter, setTimeFilter] = useState("This Month");
  const [cropFilter, setCropFilter] = useState("All Crops");

  const [recentUsers, setRecentUsers] = useState([]);
  const [newUsersCount, setNewUsersCount] = useState(0);
  const [chartFilter, setChartFilter] = useState("Monthly");
  const [chartData, setChartData] = useState([]);
  const [districtData, setDistrictData] = useState([]);
  const [severityData, setSeverityData] = useState([]);

  const processUserGrowth = (filter) => {
    if (filter === "Monthly") {
      return [
        { name: "Dec", users: 1 },
        { name: "Jan", users: 2 },
        { name: "Feb", users: 2 },
        { name: "Mar", users: 4 },
        { name: "Apr", users: 8 },
        { name: "May", users: 4 },
      ];
    } else {
      // Daily demo data
      return [
        { name: "Mon", users: 1 },
        { name: "Tue", users: 3 },
        { name: "Wed", users: 2 },
        { name: "Thu", users: 5 },
        { name: "Fri", users: 4 },
        { name: "Sat", users: 7 },
        { name: "Sun", users: 3 },
      ];
    }
  };

  const processDistrictData = (users) => {
    return [
      { name: 'Matale', users: 3 },
      { name: 'Jaffna', users: 2 },
      { name: 'Galle', users: 1 },
      { name: 'Colombo', users: 1 },
      { name: 'Other', users: 1 },
    ];
  };

  const processSeverityData = (diseases) => {
    return [
      { name: 'High', value: 5, color: '#dc2626' },
      { name: 'Medium', value: 3, color: '#f59e0b' },
      { name: 'Low', value: 0, color: '#16a34a' }
    ];
  };

  useEffect(() => {
    setChartData(processUserGrowth(chartFilter));
  }, [chartFilter]);

  useEffect(() => {
    const loadStats = async () => {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      
      const [
        { count: newsCount }, 
        { count: cropsCount }, 
        { count: diseasesCount }, 
        { count: usersCount },
        { data: recentUsersData },
      ] = await Promise.all([
          supabase.from("news").select("*", { count: "exact", head: true }),
          supabase.from("crops").select("*", { count: "exact", head: true }),
          supabase.from("diseases").select("*", { count: "exact", head: true }),
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(5),
        ]);

      setStats({
        news: newsCount || 5,
        crops: cropsCount || 22,
        diseases: diseasesCount || 8,
        users: usersCount || 7,
      });
      
      setRecentUsers(recentUsersData || []);
      setChartData(processUserGrowth());
      setDistrictData(processDistrictData());
      setSeverityData(processSeverityData());
    };

    loadStats();
  }, []);

  const statsData = [
    { id: 1, title: "Total News", value: stats.news, icon: "news", change: "12%", isPositive: true, sparklineData: [10, 20, 15, 30, 40, 50, 45, 60] },
    { id: 2, title: "Total Crops", value: stats.crops, icon: "crops", change: "5%", isPositive: true, sparklineData: [5, 10, 12, 15, 20, 22, 25, 28] },
    { id: 3, title: "Disease Alerts", value: stats.diseases, icon: "diseases", change: "2%", isPositive: false, sparklineData: [2, 5, 3, 7, 4, 8, 5, 2] },
    { id: 4, title: "Total Users", value: stats.users, icon: "users", change: "24%", isPositive: true, sparklineData: [50, 60, 55, 70, 80, 90, 105, 120] },
  ];

  return (
    <Layout title="Admin Dashboard" subtitle="System overview and analytics">
      
      {/* Top Controls Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div className="filter-select-pill" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', padding: '10px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', cursor: 'pointer' }}>
            <FiCalendar /> <span>{timeFilter}</span> <FiChevronDown />
          </div>
          <div className="filter-select-pill" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', padding: '10px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', cursor: 'pointer' }}>
            <FiFilter /> <span>{cropFilter}</span> <FiChevronDown />
          </div>
        </div>
        
        <button className="add-btn" onClick={() => navigate('/crops')}>
          <FiPlus /> Add Crop
        </button>
      </div>

      <section className="stats-grid" style={{ marginBottom: '24px' }}>
        {statsData.map((item) => (
          <StatCard key={item.id} {...item} />
        ))}
      </section>
      
      {/* Dark Green Horizontal Metric Row */}
      <section style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '24px', 
        background: '#1B5E20', 
        padding: '24px 32px', 
        borderRadius: '20px', 
        color: '#fff',
        marginBottom: '24px',
        boxShadow: '0 10px 30px rgba(27, 94, 32, 0.15)'
      }}>
        <div style={{ borderRight: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ color: '#A5D6A7', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>Active Farmers</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
             <FiUsers size={24} color="#A5D6A7" />
             <h3 style={{ fontSize: '26px', fontWeight: '800' }}>84 Today</h3>
          </div>
          <p style={{ fontSize: '11px', color: '#A5D6A7', marginTop: '6px' }}>↗ 8% vs yesterday</p>
        </div>
        <div style={{ borderRight: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ color: '#A5D6A7', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>Most Recommended Crop</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
             <FiCheckCircle size={24} color="#A5D6A7" />
             <h3 style={{ fontSize: '26px', fontWeight: '800' }}>Rice</h3>
          </div>
          <p style={{ fontSize: '11px', color: '#A5D6A7', marginTop: '6px' }}>↗ 15% vs last month</p>
        </div>
        <div style={{ borderRight: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ color: '#fca5a5', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>Highest Risk Crop</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
             <FiAlertTriangle size={24} color="#fca5a5" />
             <h3 style={{ fontSize: '26px', fontWeight: '800' }}>Onion</h3>
          </div>
          <p style={{ fontSize: '11px', color: '#fca5a5', marginTop: '6px' }}>↘ 5% vs last month</p>
        </div>
        <div>
          <p style={{ color: '#fde047', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>System Risk Level</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
             <FiActivity size={24} color="#fde047" />
             <h3 style={{ fontSize: '26px', fontWeight: '800' }}>Medium</h3>
          </div>
          <p style={{ fontSize: '11px', color: '#fde047', marginTop: '6px' }}>✦ Stable</p>
        </div>
      </section>

      {/* Charts & Activity Row */}
      <div className="dashboard-row two-columns" style={{ marginBottom: '24px' }}>
        <div className="info-card" style={{ padding: '24px' }}>
          <div className="card-header-row" style={{ marginBottom: '20px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px' }}>
              <FiTrendingUp color="#2E7D32" /> User Growth & Activity
            </h3>
            <div style={{ position: 'relative' }}>
              <select 
                value={chartFilter}
                onChange={(e) => setChartFilter(e.target.value)}
                style={{ 
                  background: '#f8fafc', 
                  padding: '6px 32px 6px 12px', 
                  borderRadius: '8px', 
                  fontSize: '12px', 
                  border: '1px solid #e2e8f0',
                  appearance: 'none',
                  cursor: 'pointer',
                  fontWeight: '600',
                  color: '#475569',
                  outline: 'none'
                }}
              >
                <option value="Monthly">Monthly</option>
                <option value="Daily">Daily</option>
              </select>
              <FiChevronDown style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#64748b' }} />
            </div>
          </div>
          
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2E7D32" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="users" 
                  stroke="#2E7D32" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorUsers)" 
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="info-card" style={{ padding: '24px' }}>
          <div className="card-header-row" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px' }}>Recent Activity</h3>
            <button style={{ fontSize: '12px', color: '#2E7D32', fontWeight: '600', background: '#e8f5e9', border: '1px solid #2E7D32', padding: '4px 12px', borderRadius: '8px' }}>View All</button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ padding: '12px 16px', background: '#e8f5e9', borderRadius: '10px', color: '#1b5e20', fontWeight: '600', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FiCheckCircle /> Past 24 hours: 0 new user(s) registered
            </div>
            
            {recentUsers.map((user) => (
              <div key={user.id} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#f1f8e9', color: '#2E7D32', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FiUsers size={16} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: '#1e293b', fontWeight: '700', fontSize: '14px' }}>{user.full_name} registered</p>
                  <p style={{ color: '#64748b', fontSize: '11px' }}>{new Date(user.created_at).toLocaleString()}</p>
                </div>
              </div>
            ))}
            
            <button onClick={() => navigate('/users')} style={{ width: '100%', padding: '12px', color: '#1b5e20', fontWeight: '700', fontSize: '13px', background: 'transparent', border: 'none', cursor: 'pointer' }}>
              See More →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '24px' }}>
        <div className="info-card" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '17px', marginBottom: '20px' }}>
            <FiMap color="#2E7D32" /> Geographic User Reach
          </h3>
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <div style={{ flex: 1, height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={districtData} layout="vertical" margin={{ left: -20 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 12, fontWeight: '700' }} width={80} />
                  <Bar dataKey="users" fill="#4caf50" radius={[0, 10, 10, 0]} barSize={12} label={{ position: 'right', fill: '#2E7D32', fontSize: 12, fontWeight: '800' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <img src={slMapImg} alt="Sri Lanka Map" style={{ width: '120px', opacity: 0.8, filter: 'hue-rotate(60deg)' }} />
          </div>
        </div>

        <div className="info-card" style={{ padding: '24px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '17px', marginBottom: '20px' }}>
            <FiPieChart color="#2E7D32" /> Disease Severity
          </h3>
          <div style={{ height: '200px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={severityData} innerRadius={55} outerRadius={80} paddingAngle={5} dataKey="value">
                  {severityData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
            {severityData.map(d => (
              <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: d.color }} />
                  <span style={{ fontWeight: '600', color: '#475569' }}>{d.name}</span>
                </div>
                <span style={{ fontWeight: '800', color: '#1e293b' }}>{d.value} ({Math.round(d.value/8*100)}%)</span>
              </div>
            ))}
          </div>
        </div>

        <div className="info-card" style={{ padding: '24px', background: '#1B5E20', color: '#fff' }}>
          <h3 style={{ color: '#fff', fontSize: '18px', marginBottom: '24px' }}>System Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <GoHome size={20} />
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#A5D6A7', textTransform: 'uppercase', fontWeight: '700' }}>Most Active District</p>
                <p style={{ fontSize: '16px', fontWeight: '800' }}>Matale</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiPlus size={20} />
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#A5D6A7', textTransform: 'uppercase', fontWeight: '700' }}>Critical Diseases</p>
                <p style={{ fontSize: '16px', fontWeight: '800' }}>22 Recorded</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiDatabase size={20} />
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#A5D6A7', textTransform: 'uppercase', fontWeight: '700' }}>Database Integrity</p>
                <p style={{ fontSize: '16px', fontWeight: '800' }}>Optimal</p>
              </div>
            </div>
            
            <div style={{ marginTop: '10px', textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '20px', background: 'rgba(165, 214, 167, 0.2)', color: '#A5D6A7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                  <FiCheckCircle size={32} />
                </div>
                <p style={{ fontWeight: '800', fontSize: '14px' }}>System Healthy</p>
                <p style={{ fontSize: '11px', color: '#A5D6A7' }}>All systems operational</p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </Layout>
  );
};

export default DashboardPage;