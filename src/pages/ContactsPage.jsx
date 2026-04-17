import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { FiEdit2, FiPlus, FiSearch, FiTrash2, FiX } from "react-icons/fi";

const initialForm = {
  office_name: "",
  phone: "",
  district: "",
  type: "Agriculture Office",
};

const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");

  const [formData, setFormData] = useState(initialForm);

  const fetchContacts = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
      setContacts(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const districtOptions = useMemo(() => {
    const districts = contacts
      .map((item) => item.district)
      .filter(Boolean)
      .filter((value, index, arr) => arr.indexOf(value) === index);

    return districts.sort((a, b) => a.localeCompare(b));
  }, [contacts]);

  const filteredContacts = useMemo(() => {
    return contacts.filter((item) => {
      const matchesSearch =
        item.office_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.district?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDistrict =
        districtFilter === "all" ? true : item.district === districtFilter;

      return matchesSearch && matchesDistrict;
    });
  }, [contacts, searchTerm, districtFilter]);

  const resetForm = () => {
    setFormData(initialForm);
    setEditingContact(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditModal = (item) => {
    setEditingContact(item);
    setFormData({
      office_name: item.office_name || "",
      phone: item.phone || "",
      district: item.district || "",
      type: item.type || "Agriculture Office",
    });
    setShowForm(true);
  };

  const closeModal = () => {
    setShowForm(false);
    resetForm();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.office_name.trim()) {
      alert("Office name is required");
      return;
    }

    if (!formData.phone.trim()) {
      alert("Phone number is required");
      return;
    }

    setSubmitting(true);

    if (editingContact) {
      const { error } = await supabase
        .from("contacts")
        .update({
          office_name: formData.office_name,
          phone: formData.phone,
          district: formData.district,
          type: formData.type,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingContact.id);

      if (error) {
        alert("Failed to update contact");
      } else {
        closeModal();
        fetchContacts();
      }
    } else {
      const { error } = await supabase.from("contacts").insert([
        {
          office_name: formData.office_name,
          phone: formData.phone,
          district: formData.district,
          type: formData.type,
        },
      ]);

      if (error) {
        alert("Failed to add contact");
      } else {
        closeModal();
        fetchContacts();
      }
    }

    setSubmitting(false);
  };

  const deleteContact = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this contact?"
    );
    if (!confirmed) return;

    const { error } = await supabase.from("contacts").delete().eq("id", id);

    if (error) {
      alert("Failed to delete contact");
    } else {
      fetchContacts();
    }
  };

  return (
    <Layout
      title="Contacts Management"
      subtitle="Manage agriculture offices, support hotlines and important contact records."
    >
      <div className="page-toolbar">
        <div className="page-toolbar-left">
          <div className="filter-search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search office, phone, district or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
          >
            <option value="all">All Districts</option>
            {districtOptions.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </div>

        <button className="primary-btn" onClick={openAddModal}>
          Add Contact
        </button>
      </div>

      <div className="table-card">
        <div className="card-header-row">
          <h3>All Contact Records</h3>
          <span className="record-count">{filteredContacts.length} records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading contact data...</div>
        ) : filteredContacts.length === 0 ? (
          <div className="empty-state">No contact records found.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Office Name</th>
                  <th>Phone Number</th>
                  <th>District</th>
                  <th>Type</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredContacts.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="news-title-cell">
                        <strong>{item.office_name}</strong>
                      </div>
                    </td>

                    <td>{item.phone || "-"}</td>
                    <td>{item.district || "-"}</td>

                    <td>
                      <span className="contact-type-badge">
                        {item.type || "-"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="table-icon-btn"
                          onClick={() => openEditModal(item)}
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>

                        <button
                          className="table-icon-btn delete"
                          onClick={() => deleteContact(item.id)}
                          title="Delete"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-card large">
            <div className="modal-header">
              <h3>{editingContact ? "Edit Contact" : "Add Contact"}</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="news-form-grid contact-form">
              <div className="form-group">
                <label>Office Name</label>
                <input
                  type="text"
                  name="office_name"
                  placeholder="Enter office name"
                  value={formData.office_name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>District</label>
                <input
                  type="text"
                  name="district"
                  placeholder="Enter district"
                  value={formData.district}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Contact Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                >
                  <option value="Agriculture Office">Agriculture Office</option>
                  <option value="Weather Hotline">Weather Hotline</option>
                  <option value="Fertilizer Support">Fertilizer Support</option>
                  <option value="Emergency">Emergency</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="modal-footer full-width">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-btn" disabled={submitting}>
                  {submitting
                    ? "Saving..."
                    : editingContact
                    ? "Update Contact"
                    : "Save Contact"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ContactsPage;