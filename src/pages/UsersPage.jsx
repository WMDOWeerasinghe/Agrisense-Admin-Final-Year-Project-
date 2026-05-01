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

        <button className="add-btn" style={{ border: 'none', padding: '10px 20px', cursor: 'pointer', fontWeight: 'bold' }} onClick={openAddModal}>
          Add User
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
          <div className="users-list" style={{ marginTop: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1fr 150px', gap: '16px', padding: '12px 20px', background: '#f9fafb', borderBottom: '1px solid #e5e7eb', fontSize: '12px', fontWeight: 'bold', color: '#6b7280' }}>
              <div>Name</div>
              <div>Role</div>
              <div>District</div>
              <div>Status</div>
              <div>Created</div>
              <div style={{ textAlign: 'center' }}>Actions</div>
            </div>

            {filteredUsers.map((item) => (
              <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1fr 150px', gap: '16px', padding: '16px 20px', borderBottom: '1px solid #e5e7eb', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <strong style={{ fontSize: '14px', color: '#111827' }}>{item.full_name || "Unnamed User"}</strong>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{item.id}</div>
                </div>

                <div>
                  <span style={{ background: item.role === 'admin' ? '#ede9fe' : '#f3f4f6', color: item.role === 'admin' ? '#6d28d9' : '#374151', padding: '6px 12px', borderRadius: '20px', fontWeight: '600', fontSize: '12px', textTransform: 'capitalize' }}>
                    {item.role || "farmer"}
                  </span>
                </div>

                <div style={{ fontSize: '14px', color: '#374151', fontWeight: '500' }}>
                  {item.district || "-"}
                </div>

                <div>
                  <span style={{ background: item.status === 'Active' ? '#dcfce7' : '#fee2e2', color: item.status === 'Active' ? '#16a34a' : '#ef4444', padding: '6px 12px', borderRadius: '20px', fontWeight: '600', fontSize: '12px' }}>
                    {item.status || "Active"}
                  </span>
                </div>

                <div style={{ fontSize: '14px', color: '#374151', fontWeight: '500' }}>
                  {item.created_at ? new Date(item.created_at).toLocaleDateString() : "-"}
                </div>

                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  <button 
                    onClick={() => openEditModal(item)}
                    className="icon-btn-v2 edit"
                    title="Edit">
                    <FiEdit2 size={15} />
                  </button>
                  <button 
                    onClick={() => deleteUser(item.id)}
                    className="icon-btn-v2 delete"
                    title="Delete">
                    <FiTrash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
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