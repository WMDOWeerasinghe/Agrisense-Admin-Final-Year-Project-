import Layout from "../components/Layout";
import TableCard from "../components/TableCard";
import { contactsList } from "../data/dashboardData";

const ContactsPage = () => {
  return (
    <Layout
      title="Contacts Management"
      subtitle="Maintain important support contacts and office records."
    >
      <div className="page-actions">
        <button className="primary-btn">Add Contact</button>
        <button className="primary-outline-btn">Download</button>
      </div>

      <TableCard
        title="Contact Directory"
        headers={["Office", "Phone", "District"]}
        data={contactsList}
        columns={["office", "phone", "district"]}
      />
    </Layout>
  );
};

export default ContactsPage;