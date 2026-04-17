import Layout from "../components/Layout";
import TableCard from "../components/TableCard";
import { newsList } from "../data/dashboardData";

const NewsPage = () => {
  return (
    <Layout
      title="News Management"
      subtitle="Create, edit and publish agriculture related news."
    >
      <div className="page-actions">
        <button className="primary-btn">Add News</button>
        <button className="primary-outline-btn">Export</button>
      </div>

      <TableCard
        title="All News Articles"
        headers={["Title", "Category", "Status", "Date"]}
        data={newsList}
        columns={["title", "category", "status", "date"]}
      />
    </Layout>
  );
};

export default NewsPage;