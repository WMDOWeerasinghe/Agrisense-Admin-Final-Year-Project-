import Layout from "../components/Layout";
import TableCard from "../components/TableCard";
import { usersList } from "../data/dashboardData";

const UsersPage = () => {
  return (
    <Layout
      title="User Management"
      subtitle="Manage farmers, officers and admin user accounts."
    >
      <div className="page-actions">
        <button className="primary-btn">Add User</button>
        <button className="primary-outline-btn">Filter Users</button>
      </div>

      <TableCard
        title="User Records"
        headers={["Name", "Role", "District", "Status"]}
        data={usersList}
        columns={["name", "role", "district", "status"]}
      />
    </Layout>
  );
};

export default UsersPage;