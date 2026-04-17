import Layout from "../components/Layout";
import TableCard from "../components/TableCard";
import { cropsList } from "../data/dashboardData";

const CropsPage = () => {
  return (
    <Layout
      title="Crop Management"
      subtitle="Manage crop records, season mapping and recommendations."
    >
      <div className="page-actions">
        <button className="primary-btn">Add Crop</button>
        <button className="primary-outline-btn">Import Data</button>
      </div>

      <TableCard
        title="Crop Records"
        headers={["Crop", "Season", "Recommendation", "Status"]}
        data={cropsList}
        columns={["crop", "season", "recommendation", "status"]}
      />
    </Layout>
  );
};

export default CropsPage;