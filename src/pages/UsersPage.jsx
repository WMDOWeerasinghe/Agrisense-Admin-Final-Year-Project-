import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { FiEdit2, FiSearch, FiTrash2, FiUserPlus, FiX } from "react-icons/fi";

const initialForm = {
  full_name: "",
  role: "farmer",
  district: "",
  status: "Active",
};

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [districtFilter, setDistrictFilter] = useState("all");

  const [formData, setFormData] = useState(initialForm);

  const fetchUsers = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
      setUsers(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const districtOptions = useMemo(() => {
    const districts = users
      .map((item) => item.district)
      .filter(Boolean)
      .filter((value, index, arr) => arr.indexOf(value) === index);

    return districts.sort((a, b) => a.localeCompare(b));
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((item) => {
      const matchesSearch =
        item.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.district?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesRole =
        roleFilter === "all" ? true : item.role === roleFilter;

      const matchesDistrict =
        districtFilter === "all" ? true : item.district === districtFilter;

      return matchesSearch && matchesRole && matchesDistrict;
    });
  }, [users, searchTerm, roleFilter, districtFilter]);

  const resetForm = () => {
    setFormData(initialForm);
    setEditingUser(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditModal = (item) => {
    setEditingUser(item);
    setFormData({
      full_name: item.full_name || "",
      role: item.role || "farmer",
      district: item.district || "",
      status: item.status || "Active",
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

    if (!formData.full_name.trim()) {
      alert("Full name is required");
      return;
    }

    setSubmitting(true);

    if (editingUser) {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: formData.full_name,
          role: formData.role,
          district: formData.district,
          status: formData.status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingUser.id);

      if (error) {
        alert("Failed to update user");
      } else {
        closeModal();
        fetchUsers();
      }
    } else {
      alert(
        "New user accounts should be created from Supabase Authentication first. This form is for editing profile details after signup."
      );
    }

    setSubmitting(false);
  };

  const deleteUser = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this profile record?"
    );
    if (!confirmed) return;

    const { error } = await supabase.from("profiles").delete().eq("id", id);

    if (error) {
      alert("Failed to delete user");
    } else {
      fetchUsers();
    }
  };

  return (
    <Layout
      title="Users Management"
      subtitle="Manage farmer, admin and user profile records."
    >
      <div className="page-toolbar">
        <div className="page-toolbar-left">
          <div className="filter-search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search user, role or district..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="farmer">Farmer</option>
          </select>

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
          <FiUserPlus />
          <span style={{ marginLeft: 8 }}>Add User</span>
        </button>
      </div>

      <div className="table-card">
        <div className="card-header-row">
          <h3>All User Profiles</h3>
          <span className="record-count">{filteredUsers.length} records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading user data...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">No user profiles found.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>District</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="news-title-cell">
                        <strong>{item.full_name || "Unnamed User"}</strong>
                        <p>{item.id}</p>
                      </div>
                    </td>

                    <td>
                      <span className={`role-badge ${item.role || "farmer"}`}>
                        {item.role || "farmer"}
                      </span>
                    </td>

                    <td>{item.district || "-"}</td>

                    <td>
                      <span
                        className={`status-badge ${
                          item.status === "Active" ? "published" : "draft"
                        }`}
                      >
                        {item.status || "Active"}
                      </span>
                    </td>

                    <td>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : "-"}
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
                          onClick={() => deleteUser(item.id)}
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
              <h3>{editingUser ? "Edit User" : "Add User"}</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="users-form">
              {!editingUser && (
                <div className="info-note full-width">
                  New users should first be created in Supabase Authentication.
                  Then their profile can be managed here.
                </div>
              )}

              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  placeholder="Enter full name"
                  value={formData.full_name}
                  onChange={handleChange}
                  disabled={!editingUser}
                />
              </div>

              <div className="form-group">
                <label>Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  disabled={!editingUser}
                >
                  <option value="farmer">Farmer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="form-group">
                <label>District</label>
                <input
                  type="text"
                  name="district"
                  placeholder="Enter district"
                  value={formData.district}
                  onChange={handleChange}
                  disabled={!editingUser}
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={!editingUser}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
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

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={submitting || !editingUser}
                >
                  {submitting ? "Saving..." : "Update User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default UsersPage;