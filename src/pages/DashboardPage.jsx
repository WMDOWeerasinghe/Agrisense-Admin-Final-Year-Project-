import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import { supabase } from "../lib/supabase";

const DashboardPage = () => {
  const [stats, setStats] = useState({
    news: 0,
    crops: 0,
    diseases: 0,
    users: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      const [{ count: newsCount }, { count: cropsCount }, { count: diseasesCount }, { count: usersCount }] =
        await Promise.all([
          supabase.from("news").select("*", { count: "exact", head: true }),
          supabase.from("crops").select("*", { count: "exact", head: true }),
          supabase.from("diseases").select("*", { count: "exact", head: true }),
          supabase.from("profiles").select("*", { count: "exact", head: true }),
        ]);

      setStats({
        news: newsCount || 0,
        crops: cropsCount || 0,
        diseases: diseasesCount || 0,
        users: usersCount || 0,
      });
    };

    loadStats();
  }, []);

  const statsData = [
    { id: 1, title: "Total News", value: stats.news, icon: "news", change: "+0%" },
    { id: 2, title: "Total Crops", value: stats.crops, icon: "crops", change: "+0%" },
    { id: 3, title: "Disease Alerts", value: stats.diseases, icon: "diseases", change: "+0%" },
    { id: 4, title: "Total Users", value: stats.users, icon: "users", change: "+0%" },
  ];

  return (
    <Layout title="Admin Dashboard" subtitle="System overview">
      <section className="stats-grid">
        {statsData.map((item) => (
          <StatCard key={item.id} {...item} />
        ))}
      </section>
    </Layout>
  );
};

export default DashboardPage;