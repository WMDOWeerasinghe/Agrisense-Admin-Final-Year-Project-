import Layout from "../components/Layout";
import TableCard from "../components/TableCard";
import { diseasesList } from "../data/dashboardData";

const DiseasesPage = () => {
  return (
    <Layout
      title="Disease Management"
      subtitle="Track and publish crop disease information and alerts."
    >
      <div className="page-actions">
        <button className="primary-btn">Add Disease Alert</button>
        <button className="primary-outline-btn">Generate Report</button>
      </div>

      <TableCard
        title="Disease Records"
        headers={["Disease", "Crop", "Risk", "Status"]}
        data={diseasesList}
        columns={["disease", "crop", "risk", "status"]}
      />
    </Layout>
  );
};

export default DiseasesPage;