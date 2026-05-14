import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { FiEdit2, FiPlus, FiSearch, FiTrash2, FiX, FiChevronDown, FiChevronRight, FiPhone, FiMapPin, FiInfo } from "react-icons/fi";
import { PiLeafFill } from "react-icons/pi";

const initialForm = {
  // English (Main)
  office_name_en: "",
  type_en: "Agriculture Office",
  // Shared
  phone: "",
  district: "",
  // Sinhala
  office_name_si: "",
  type_si: "කෘෂිකර්ම කාර්යාලය",
  // Tamil
  office_name_ta: "",
  type_ta: "விவசாய அலுவலகம்",
};

const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const [formData, setFormData] = useState(initialForm);
  const [openSection, setOpenSection] = useState("en");

  const fetchContacts = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch contacts error:", error);
    } else {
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
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        item.office_name_en?.toLowerCase().includes(q) ||
        item.office_name?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.district?.toLowerCase().includes(q) ||
        item.type_en?.toLowerCase().includes(q) ||
        item.type?.toLowerCase().includes(q);

      const matchesDistrict =
        districtFilter === "all" ? true : item.district === districtFilter;

      return matchesSearch && matchesDistrict;
    });
  }, [contacts, searchTerm, districtFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, districtFilter]);

  const resetForm = () => {
    setFormData(initialForm);
    setEditingContact(null);
    setOpenSection("en");
  };

  const openAddModal = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditModal = (item) => {
    setEditingContact(item);
    setFormData({
      office_name_en: item.office_name_en || item.office_name || "",
      type_en: item.type_en || item.type || "Agriculture Office",
      phone: item.phone || "",
      district: item.district || "",
      
      office_name_si: item.office_name_si || "",
      type_si: item.type_si || "කෘෂිකර්ම කාර්යාලය",
      
      office_name_ta: item.office_name_ta || "",
      type_ta: item.type_ta || "விவசாய அலுவலகம்",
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

    if (!formData.office_name_en.trim()) {
      alert("English office name is required");
      return;
    }

    if (!formData.phone.trim()) {
      alert("Phone number is required");
      return;
    }

    setSubmitting(true);

    const payload = {
      office_name_en: formData.office_name_en,
      office_name_si: formData.office_name_si,
      office_name_ta: formData.office_name_ta,
      type: formData.type_en, // Mapping EN type to the single 'type' column in DB
      phone: formData.phone,
      district: formData.district,
      updated_at: new Date().toISOString(),
    };

    if (editingContact) {
      const { error } = await supabase
        .from("contacts")
        .update(payload)
        .eq("id", editingContact.id);

      if (error) {
        console.error("Update contact error:", error);
        alert("Failed to update contact");
      } else {
        closeModal();
        fetchContacts();
      }
    } else {
      const { error } = await supabase.from("contacts").insert([payload]);

      if (error) {
        console.error("Add contact error:", error);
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

  const renderSection = (langCode, title, content) => {
    const isOpen = openSection === langCode;

    return (
      <div style={{ marginBottom: '16px', border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>
        <div 
          style={{ padding: '16px 20px', background: isOpen ? '#f0fdf4' : '#f9fafb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderBottom: isOpen ? '1px solid #e5e7eb' : 'none' }}
          onClick={() => setOpenSection(isOpen ? null : langCode)}
        >
          <h4 style={{ margin: 0, color: isOpen ? '#16a34a' : '#374151', fontSize: '16px', fontWeight: '600' }}>{title}</h4>
          {isOpen ? <FiChevronDown size={20} color="#16a34a" /> : <FiChevronRight size={20} color="#6b7280" />}
        </div>
        
        {isOpen && (
          <div style={{ padding: '24px', background: '#fff' }}>
            {content}
          </div>
        )}
      </div>
    );
  };

  return (
    <Layout
      title="Contacts Management"
      subtitle="Manage agriculture offices, support hotlines and important contact records in multiple languages."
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

        <button className="add-btn" onClick={openAddModal}>
          + Add Contact
        </button>
      </div>

      <div className="premium-card-list">
        <div className="card-header-row" style={{ margin: 0, padding: '0 24px' }}>
          <h3>All Contact Records</h3>
          <span className="record-count">{filteredContacts.length} records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading contact data...</div>
        ) : filteredContacts.length === 0 ? (
          <div className="empty-state">No contact records found.</div>
        ) : (
          <>
            {/* Table Header Labels */}
            <div className="premium-card" style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: '0 24px', marginBottom: '-10px', gridTemplateColumns: '1.5fr 1fr 1fr 1.2fr 120px' }}>
              <div className="header-label">Office Name</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Phone Number</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>District</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Type</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Actions</div>
            </div>

            {filteredContacts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item) => (
              <div key={item.id} className="premium-card" style={{ gridTemplateColumns: '1.5fr 1fr 1fr 1.2fr 120px' }}>
                {/* Office Name and Translations */}
                <div className="lang-group">
                  <h4 className="premium-card-title">{item.office_name_en || item.office_name || "-"}</h4>
                  <div className="lang-item">
                    <span className="lang-tag en">EN</span>
                    <span className="lang-value">{item.office_name_en || item.office_name || "-"}</span>
                  </div>
                  <div className="lang-item">
                    <span className="lang-tag si">SI</span>
                    <span className="lang-value">{item.office_name_si || "-"}</span>
                  </div>
                  <div className="lang-item">
                    <span className="lang-tag ta">TA</span>
                    <span className="lang-value">{item.office_name_ta || "-"}</span>
                  </div>
                </div>

                {/* Phone */}
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', color: '#1e293b', fontWeight: '600' }}>
                  <FiPhone size={14} color="#16a34a" />
                  {item.phone || "-"}
                </div>

                {/* District */}
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', color: '#475569', fontWeight: '500' }}>
                  <FiMapPin size={14} color="#16a34a" />
                  {item.district || "-"}
                </div>

                {/* Type */}
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <span style={{ background: '#e6f7ee', color: '#16a34a', padding: '6px 14px', borderRadius: '14px', fontWeight: '800', fontSize: '11px', textTransform: 'uppercase' }}>
                    {item.type_en || item.type || "General"}
                  </span>
                </div>

                {/* Actions */}
                <div className="action-group" style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <button className="btn-outline-action edit" onClick={() => openEditModal(item)} title="Edit"><FiEdit2 size={16} /></button>
                  <button className="btn-outline-action delete" onClick={() => deleteContact(item.id)} title="Delete"><FiTrash2 size={16} /></button>
                </div>
              </div>
            ))}
            
            <div className="pagination-footer" style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 24px 24px' }}>
               <div style={{ fontSize: '13px', color: '#64748b' }}>
                 Showing {Math.min(filteredContacts.length, (currentPage - 1) * itemsPerPage + 1)} to {Math.min(currentPage * itemsPerPage, filteredContacts.length)} of {filteredContacts.length} contacts
               </div>
               <div className="pagination-controls" style={{ display: 'flex', gap: '8px' }}>
                 <button 
                   className="page-btn" 
                   disabled={currentPage === 1} 
                   onClick={() => setCurrentPage(prev => prev - 1)}
                   style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
                 >
                   <FiChevronRight style={{ transform: 'rotate(180deg)' }} />
                 </button>
                 {[...Array(Math.ceil(filteredContacts.length / itemsPerPage))].map((_, i) => (
                   <button 
                     key={i} 
                     className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                     onClick={() => setCurrentPage(i + 1)}
                     style={{ 
                       padding: '8px 14px', 
                       borderRadius: '8px', 
                       border: '1px solid #e2e8f0', 
                       background: currentPage === i + 1 ? '#16a34a' : '#fff', 
                       color: currentPage === i + 1 ? '#fff' : '#1f2937',
                       fontWeight: '600',
                       cursor: 'pointer'
                     }}
                   >
                     {i + 1}
                   </button>
                 ))}
                 <button 
                   className="page-btn" 
                   disabled={currentPage === Math.ceil(filteredContacts.length / itemsPerPage)} 
                   onClick={() => setCurrentPage(prev => prev + 1)}
                   style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', cursor: currentPage === Math.ceil(filteredContacts.length / itemsPerPage) ? 'not-allowed' : 'pointer' }}
                 >
                   <FiChevronRight />
                 </button>
               </div>
            </div>
          </>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" style={{ overflowY: 'auto', padding: '40px 24px' }}>
          <div className="modal-card" style={{ maxWidth: '600px', margin: 'auto' }}>
            <div className="modal-header">
              <h3>{editingContact ? "Edit Contact" : "Add Contact"}</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
              
              {renderSection("en", "ENGLISH (MAIN SECTION)", (
                <div className="news-form-grid contact-form">
                  <div className="form-group full-width">
                    <label>Office Name (EN)</label>
                    <input type="text" name="office_name_en" placeholder="Enter office name" value={formData.office_name_en} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input type="text" name="phone" placeholder="Enter phone number" value={formData.phone} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>District</label>
                    <input type="text" name="district" placeholder="Enter district" value={formData.district} onChange={handleChange} />
                  </div>
                  <div className="form-group full-width">
                    <label>Contact Type (EN)</label>
                    <select name="type_en" value={formData.type_en} onChange={handleChange}>
                      <option value="Agriculture Office">Agriculture Office</option>
                      <option value="Weather Hotline">Weather Hotline</option>
                      <option value="Fertilizer Support">Fertilizer Support</option>
                      <option value="Emergency">Emergency</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              ))}

              {renderSection("si", "SINHALA (TRANSLATION SECTION)", (
                <div className="news-form-grid contact-form">
                  <div className="form-group full-width">
                    <label>Office Name (SI)</label>
                    <input type="text" name="office_name_si" placeholder="කාර්යාලයේ නම" value={formData.office_name_si} onChange={handleChange} />
                  </div>
                  <div className="form-group full-width">
                    <label>Contact Type (SI)</label>
                    <input type="text" name="type_si" placeholder="සම්බන්ධතා වර්ගය" value={formData.type_si} onChange={handleChange} />
                  </div>
                </div>
              ))}

              {renderSection("ta", "TAMIL (TRANSLATION SECTION)", (
                <div className="news-form-grid contact-form">
                  <div className="form-group full-width">
                    <label>Office Name (TA)</label>
                    <input type="text" name="office_name_ta" placeholder="அலுவலகத்தின் பெயர்" value={formData.office_name_ta} onChange={handleChange} />
                  </div>
                  <div className="form-group full-width">
                    <label>Contact Type (TA)</label>
                    <input type="text" name="type_ta" placeholder="தொடர்பு வகை" value={formData.type_ta} onChange={handleChange} />
                  </div>
                </div>
              ))}

              <div className="modal-footer full-width" style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #e5e7eb' }}>
                <button type="button" className="secondary-btn" onClick={closeModal}>Cancel</button>
                <button type="submit" className="primary-btn" disabled={submitting}>
                  {submitting ? "Saving..." : editingContact ? "Update Contact" : "Save Contact"}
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