import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import TableCard from "../components/TableCard";
import { statsData, recentActivities, newsList, usersList } from "../data/dashboardData";

const DashboardPage = () => {
  return (
    <Layout
      title="Admin Dashboard"
      subtitle="Welcome back. Here is your agriculture system overview."
    >
      <section className="stats-grid">
        {statsData.map((item) => (
          <StatCard
            key={item.id}
            title={item.title}
            value={item.value}
            icon={item.icon}
            change={item.change}
          />
        ))}
      </section>

      <section className="dashboard-row two-columns">
        <div className="info-card">
          <div className="card-header-row">
            <h3>Season Overview</h3>
            <button className="primary-outline-btn">Update Season</button>
          </div>

          <div className="season-box">
            <div className="season-badge">Current Season</div>
            <h2>Yala Season</h2>
            <p>
              The current active farming season is Yala. Crop recommendations,
              weather updates, and disease alerts are active for this season.
            </p>

            <div className="season-meta-grid">
              <div className="meta-box">
                <span>Start Month</span>
                <strong>May</strong>
              </div>
              <div className="meta-box">
                <span>End Month</span>
                <strong>August</strong>
              </div>
              <div className="meta-box">
                <span>Recommended Crops</span>
                <strong>Rice, Corn</strong>
              </div>
              <div className="meta-box">
                <span>System Status</span>
                <strong>Active</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="info-card">
          <div className="card-header-row">
            <h3>Quick Actions</h3>
          </div>

          <div className="action-list">
            <button className="action-button">Add News Article</button>
            <button className="action-button">Add New Crop</button>
            <button className="action-button">Publish Disease Alert</button>
            <button className="action-button">Manage User Accounts</button>
          </div>
        </div>
      </section>

      <section className="dashboard-row two-columns">
        <TableCard
          title="Latest News"
          headers={["Title", "Category", "Status", "Date"]}
          data={newsList}
          columns={["title", "category", "status", "date"]}
        />

        <TableCard
          title="Recent Users"
          headers={["Name", "Role", "District", "Status"]}
          data={usersList}
          columns={["name", "role", "district", "status"]}
        />
      </section>

      <section className="dashboard-row">
        <TableCard
          title="Recent Activity"
          headers={["Activity", "User", "Time", "Status"]}
          data={recentActivities}
          columns={["activity", "user", "time", "status"]}
        />
      </section>
    </Layout>
  );
};

export default DashboardPage;