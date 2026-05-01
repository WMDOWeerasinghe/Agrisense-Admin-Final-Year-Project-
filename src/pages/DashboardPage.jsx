import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import { supabase } from "../lib/supabase";
import { FiClock, FiFilter, FiActivity, FiUsers, FiInfo, FiDatabase, FiAlertTriangle, FiCheckCircle } from "react-icons/fi";

const DashboardPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    news: 0,
    crops: 0,
    diseases: 0,
    users: 0,
  });
  
  const [timeFilter, setTimeFilter] = useState("Month");
  const [cropFilter, setCropFilter] = useState("All Crops");

  const [recentUsers, setRecentUsers] = useState([]);
  const [newUsersCount, setNewUsersCount] = useState(0);

  useEffect(() => {
    const loadStats = async () => {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      
      const [
        { count: newsCount }, 
        { count: cropsCount }, 
        { count: diseasesCount }, 
        { count: usersCount },
        { data: recentUsersData },
        { count: newUsersCountData }
      ] = await Promise.all([
          supabase.from("news").select("*", { count: "exact", head: true }),
          supabase.from("crops").select("*", { count: "exact", head: true }),
          supabase.from("diseases").select("*", { count: "exact", head: true }),
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(5),
          supabase.from("profiles").select("*", { count: "exact", head: true }).gte("created_at", yesterday),
        ]);

      setStats({
        news: newsCount || 0,
        crops: cropsCount || 0,
        diseases: diseasesCount || 0,
        users: usersCount || 0,
      });
      
      setRecentUsers(recentUsersData || []);
      setNewUsersCount(newUsersCountData || 0);
    };

    loadStats();
  }, []);

  const statsData = [
    { id: 1, title: "Total News", value: stats.news || 12, icon: "news", change: "12%", isPositive: true, sparklineData: [10, 20, 15, 30, 40, 50, 45, 60] },
    { id: 2, title: "Total Crops", value: stats.crops || 45, icon: "crops", change: "5%", isPositive: true, sparklineData: [5, 10, 12, 15, 20, 22, 25, 28] },
    { id: 3, title: "Disease Alerts", value: stats.diseases || 8, icon: "diseases", change: "2%", isPositive: false, sparklineData: [2, 5, 3, 7, 4, 8, 5, 2] },
    { id: 4, title: "Total Users", value: stats.users || 120, icon: "users", change: "24%", isPositive: true, sparklineData: [50, 60, 55, 70, 80, 90, 105, 120] },
  ];

  return (
    <Layout title="Admin Dashboard" subtitle="System overview and analytics">
      
      {/* Filters */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '8px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', padding: '8px 16px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <FiClock color="#6b7280" />
          <select 
            style={{ border: 'none', outline: 'none', background: 'transparent', fontWeight: '500', color: '#374151', cursor: 'pointer' }}
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
          >
            <option>Today</option>
            <option>Week</option>
            <option>Month</option>
            <option>Year</option>
          </select>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', padding: '8px 16px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <FiFilter color="#6b7280" />
          <select 
            style={{ border: 'none', outline: 'none', background: 'transparent', fontWeight: '500', color: '#374151', cursor: 'pointer' }}
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
          >
            <option>All Crops</option>
            <option>Rice</option>
            <option>Vegetables</option>
            <option>Fruits</option>
          </select>
        </div>
      </div>

      <section className="stats-grid">
        {statsData.map((item) => (
          <StatCard key={item.id} {...item} />
        ))}
      </section>
      
      {/* ML System Overview Block */}
      <section style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '20px', 
        background: '#1B5E20', 
        padding: '24px', 
        borderRadius: '20px', 
        color: '#fff',
        boxShadow: '0 10px 25px rgba(27, 94, 32, 0.2)'
      }}>
        <div>
          <p style={{ color: '#a7f3d0', fontSize: '14px', marginBottom: '8px' }}>Active Farmers</p>
          <h3 style={{ fontSize: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiUsers /> 84 Today
          </h3>
        </div>
        <div>
          <p style={{ color: '#a7f3d0', fontSize: '14px', marginBottom: '8px' }}>Most Recommended Crop</p>
          <h3 style={{ fontSize: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiCheckCircle /> Rice
          </h3>
        </div>
        <div>
          <p style={{ color: '#fca5a5', fontSize: '14px', marginBottom: '8px' }}>Highest Risk Crop</p>
          <h3 style={{ fontSize: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiAlertTriangle /> Onion
          </h3>
        </div>
        <div>
          <p style={{ color: '#fde047', fontSize: '14px', marginBottom: '8px' }}>System Risk Level</p>
          <h3 style={{ fontSize: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiActivity /> Medium
          </h3>
        </div>
      </section>

      {/* Main Analytics and Recent Activity */}
      <div className="dashboard-row two-columns">
        <div className="info-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card-header-row" style={{ marginBottom: 0 }}>
            <h3>Main Analytics Overview</h3>
          </div>
          
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: '#f9fafb', borderRadius: '12px', border: '1px dashed #d1d5db', minHeight: '300px' }}>
             <p style={{ color: '#6b7280', fontWeight: '500' }}>📈 Crop Additions & User Registrations Trend</p>
             <p style={{ color: '#9ca3af', fontSize: '13px' }}>(Interactive charts will render here)</p>
             
             {/* Mock Chart Area */}
             <div style={{ width: '100%', height: '200px', display: 'flex', alignItems: 'flex-end', gap: '12px', padding: '24px', justifyContent: 'center', marginTop: '16px' }}>
                {[40, 70, 50, 90, 60, 110, 80].map((h, i) => (
                  <div key={i} style={{ width: '32px', height: `${h}%`, background: '#2E7D32', borderRadius: '4px 4px 0 0', opacity: 0.8 + (i * 0.05) }} />
                ))}
             </div>
          </div>
        </div>

        <div className="info-card">
          <div className="card-header-row">
            <h3>Recent Activity</h3>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '12px', background: '#e0e7ff', borderRadius: '8px', color: '#4f46e5', fontWeight: '500' }}>
              📈 Past 24 hours: {newUsersCount} new user(s) registered
            </div>
            
            {recentUsers.map((user) => (
              <div key={user.id} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', paddingBottom: '16px', borderBottom: '1px solid #f3f4f6' }}>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '10px', 
                  background: '#e0e7ff',
                  color: '#4f46e5',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontSize: '18px'
                }}>
                  <FiUsers />
                </div>
                <div>
                  <p style={{ color: '#111827', fontWeight: '500', fontSize: '15px' }}>{user.full_name || "Unnamed User"} registered</p>
                  <p style={{ color: '#6b7280', fontSize: '13px', marginTop: '4px' }}>
                    {new Date(user.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            <button 
              onClick={() => navigate('/users')}
              style={{ background: 'none', border: 'none', color: '#2E7D32', fontWeight: '600', cursor: 'pointer', textAlign: 'center', padding: '8px', marginTop: '8px' }}
            >
              See More →
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardPage;