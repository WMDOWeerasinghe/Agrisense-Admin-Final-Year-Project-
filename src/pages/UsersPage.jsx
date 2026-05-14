import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { FiEdit2, FiSearch, FiTrash2, FiUserPlus, FiX, FiUser, FiMapPin, FiCalendar, FiCheckCircle, FiSlash, FiPhone, FiChevronLeft, FiChevronRight, FiShield } from "react-icons/fi";
import { PiLeafFill } from "react-icons/pi";

const initialForm = {
  full_name: "",
  role: "farmer",
  district: "",
  status: "Active",
  phone: "",
};

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastUpdatedId, setLastUpdatedId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [districtFilter, setDistrictFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const [formData, setFormData] = useState(initialForm);

  const fetchUsers = async (silent = false) => {
    if (!silent) setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
      setUsers(data || []);
    }

    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (lastUpdatedId) {
      const timer = setTimeout(() => setLastUpdatedId(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastUpdatedId]);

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

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, roleFilter, districtFilter]);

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
      phone: item.phone || "",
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
          phone: formData.phone,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingUser.id);

      if (error) {
        alert("Failed to update user");
      } else {
        closeModal();
        setLastUpdatedId(editingUser.id);
        fetchUsers(true);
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

        <button className="add-btn" onClick={openAddModal}>
          + Add User
        </button>
      </div>

      <div className="premium-card-list">
        <div className="card-header-row" style={{ margin: '8px 0 24px 0', padding: '0 24px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', letterSpacing: '-0.01em' }}><FiUserPlus color="#16a34a" /> All User Profiles</h3>
          <span className="record-count">{filteredUsers.length} records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading user data...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">No user profiles found.</div>
        ) : (
          <>
            {/* Table Header Labels */}
            <div className="premium-card" style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: '0 24px', marginBottom: '-10px', gridTemplateColumns: '2fr 1.2fr 1.2fr 1.2fr 1fr 1.2fr 120px' }}>
              <div className="header-label" style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8' }}>User Information</div>
              <div className="header-label" style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', justifyContent: 'center' }}>Role</div>
              <div className="header-label" style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', justifyContent: 'center' }}>Phone</div>
              <div className="header-label" style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', justifyContent: 'center' }}>District</div>
              <div className="header-label" style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', justifyContent: 'center' }}>Status</div>
              <div className="header-label" style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', justifyContent: 'center' }}>Joined Date</div>
              <div className="header-label" style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', justifyContent: 'center' }}>Actions</div>
            </div>

            {filteredUsers.slice((currentPage-1)*itemsPerPage, currentPage*itemsPerPage).map((item) => (
              <div key={item.id} className={`premium-card ${lastUpdatedId === item.id ? 'highlight-updated' : ''}`} style={{ gridTemplateColumns: '2fr 1.2fr 1.2fr 1.2fr 1fr 1.2fr 120px' }}>
                {/* User Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div className="user-avatar-circle" style={{ background: item.role === 'admin' ? '#fef3c7' : '#f0fdf4', color: item.role === 'admin' ? '#d97706' : '#16a34a' }}>
                    {item.full_name?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div className="premium-card-title">{item.full_name || "Unnamed User"}</div>
                    <div className="premium-card-subtitle" style={{ fontSize: '11px' }}>{item.email || `${item.id?.substring(0,8)}@example.com`}</div>
                  </div>
                </div>

                {/* Role */}
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <span className={`role-badge ${item.role === 'admin' ? 'admin' : 'farmer'}`}>
                    {item.role === 'admin' ? <FiShield size={12} /> : <FiUser size={12} />}
                    {item.role || "farmer"}
                  </span>
                </div>

                {/* Phone */}
                <div className="icon-info-group" style={{ justifyContent: 'center' }}>
                  <FiPhone size={14} color="#16a34a" />
                  {item.phone || "Not provided"}
                </div>

                {/* District */}
                <div className="icon-info-group" style={{ justifyContent: 'center' }}>
                  <FiMapPin size={14} color="#16a34a" />
                  {item.district || "General"}
                </div>

                {/* Status */}
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <span className={`status-pill-premium ${item.status === 'Active' ? 'active' : 'inactive'}`}>
                    {item.status === 'Active' ? <FiCheckCircle size={14} /> : <FiSlash size={14} />}
                    {item.status?.toUpperCase() || "ACTIVE"}
                  </span>
                </div>

                {/* Created Date */}
                <div className="icon-info-group" style={{ justifyContent: 'center' }}>
                  <FiCalendar size={14} />
                  {item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "-"}
                </div>

                {/* Actions */}
                <div className="action-group" style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <button className="btn-outline-action edit" onClick={() => openEditModal(item)} title="Edit"><FiEdit2 size={15} /></button>
                  <button className="btn-outline-action delete" onClick={() => deleteUser(item.id)} title="Delete"><FiTrash2 size={15} /></button>
                </div>
              </div>
            ))}

            {/* Pagination Footer */}
            <div className="pagination-footer">
              <div style={{ fontSize: '13px', color: '#64748b' }}>
                Showing {(currentPage-1)*itemsPerPage + 1} to {Math.min(currentPage*itemsPerPage, filteredUsers.length)} of {filteredUsers.length} results
              </div>
              <div className="pagination-controls">
                <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)}>
                  <FiChevronLeft />
                </button>
                {[...Array(Math.ceil(filteredUsers.length / itemsPerPage))].map((_, i) => (
                  <button 
                    key={i} 
                    className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                    onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
                <button className="page-btn" disabled={currentPage === Math.ceil(filteredUsers.length / itemsPerPage)} onClick={() => setCurrentPage(prev => prev + 1)}>
                  <FiChevronRight />
                </button>
              </div>
            </div>
          </>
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
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+94 7X XXX XXXX"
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