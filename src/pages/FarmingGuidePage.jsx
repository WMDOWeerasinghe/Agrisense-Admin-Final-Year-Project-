import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import {
  FiEdit2,
  FiImage,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiX,
  FiChevronDown,
  FiChevronRight,
  FiInfo,
  FiTag,
  FiClock
} from "react-icons/fi";
import { PiLeafFill } from "react-icons/pi";

const initialForm = {
  category: "",
  title_en: "", title_si: "", title_ta: "",
  subtitle_en: "", subtitle_si: "", subtitle_ta: "",
  tips_en: "", tips_si: "", tips_ta: "",
  image_url: null,
};

const FarmingGuidePage = () => {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingGuide, setEditingGuide] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formData, setFormData] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [openSection, setOpenSection] = useState("en");

  const fetchGuides = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("farming_guides")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch guides error:", error);
      alert("Failed to load farming guides.");
    } else {
      setGuides(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchGuides();
  }, []);

  const filteredGuides = useMemo(() => {
    return guides.filter((item) => {
      const searchStr = searchTerm.toLowerCase();
      const matchesSearch =
        (item.title_en || "").toLowerCase().includes(searchStr) ||
        (item.subtitle_en || "").toLowerCase().includes(searchStr) ||
        (item.category || "").toLowerCase().includes(searchStr);
      
      const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
      
      return matchesSearch && matchesCategory;
    });
  }, [guides, searchTerm, categoryFilter]);

  const resetFormState = () => {
    setEditingGuide(null);
    setFormData(initialForm);
    setImageFile(null);
    setImagePreview("");
    setOpenSection("en");
  };

  const openAddModal = () => {
    resetFormState();
    setShowForm(true);
  };

  const openEditModal = (item) => {
    setEditingGuide(item);
    setFormData({
      category: item.category || "",
      title_en: item.title_en || "",
      title_si: item.title_si || "",
      title_ta: item.title_ta || "",
      subtitle_en: item.subtitle_en || "",
      subtitle_si: item.subtitle_si || "",
      subtitle_ta: item.subtitle_ta || "",
      tips_en: item.tips_en || "",
      tips_si: item.tips_si || "",
      tips_ta: item.tips_ta || "",
      image_url: item.image_url || null,
    });
    setImageFile(null);
    setImagePreview(item.image_url || "");
    setShowForm(true);
  };

  const closeModal = () => {
    setShowForm(false);
    resetFormState();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const uploadImage = async () => {
    if (!imageFile) return formData.image_url || null;

    const fileExt = imageFile.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
    const filePath = `guides/${fileName}`;

    const { error: uploadError } = await supabase.storage.from("news-images").upload(filePath, imageFile);
    if (uploadError) throw new Error("Image upload failed");

    const { data: publicUrlData } = supabase.storage.from("news-images").getPublicUrl(filePath);
    return publicUrlData?.publicUrl || null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category) {
      alert("Please select a category");
      return;
    }
    if (!formData.title_en.trim()) {
      alert("English title is required");
      return;
    }

    setSubmitting(true);
    try {
      const finalImageUrl = await uploadImage();
      const payload = {
        ...formData,
        image_url: finalImageUrl,
        status: "published",
      };

      if (editingGuide) {
        const { error } = await supabase
          .from("farming_guides")
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq("id", editingGuide.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("farming_guides").insert([payload]);
        if (error) throw error;
      }

      closeModal();
      fetchGuides();
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to save guide");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteGuide = async (id) => {
    if (!window.confirm("Are you sure you want to delete this farming guide?")) return;
    const { error } = await supabase.from("farming_guides").delete().eq("id", id);
    if (error) {
      console.error(error);
      alert("Failed to delete guide");
    } else {
      fetchGuides();
    }
  };

  const renderSection = (langCode, langName) => {
    const suffix = `_${langCode}`;
    const isOpen = openSection === langCode;

    return (
      <div style={{ marginBottom: '16px', border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>
        <div 
          style={{ padding: '16px 20px', background: isOpen ? '#f0fdf4' : '#f9fafb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderBottom: isOpen ? '1px solid #e5e7eb' : 'none' }}
          onClick={() => setOpenSection(isOpen ? null : langCode)}
        >
          <h4 style={{ margin: 0, color: isOpen ? '#16a34a' : '#374151', fontSize: '16px', fontWeight: '600' }}>{langName} Content</h4>
          {isOpen ? <FiChevronDown size={20} color="#16a34a" /> : <FiChevronRight size={20} color="#6b7280" />}
        </div>
        
        {isOpen && (
          <div style={{ padding: '24px', background: '#fff' }}>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label>Title</label>
              <input type="text" name={`title${suffix}`} value={formData[`title${suffix}`]} onChange={handleChange} placeholder="Guide title" />
            </div>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label>Subtitle</label>
              <input type="text" name={`subtitle${suffix}`} value={formData[`subtitle${suffix}`]} onChange={handleChange} placeholder="Short subtitle" />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea name={`tips${suffix}`} value={formData[`tips${suffix}`]} onChange={handleChange} rows="4" placeholder="Detailed guide content..." />
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Layout
      title="Farming Guide"
      subtitle="Manage expert farming tips and techniques in multiple languages."
    >
      <div className="page-toolbar">
        <div className="page-toolbar-left">
          <div className="filter-search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search guides..."
              className="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            <option value="soil">Soil Management</option>
            <option value="water">Water & Irrigation</option>
            <option value="fertilizer">Fertilizer & Nutrition</option>
            <option value="pest">Pest & Disease Control</option>
            <option value="harvest">Harvesting & Post-Harvest</option>
          </select>
        </div>

        <button className="add-btn" onClick={openAddModal}>
          + Add New Guide
        </button>
      </div>

      <div className="premium-card-list">
        <div className="card-header-row" style={{ margin: 0, padding: '0 24px' }}>
          <h3>Expert Farming Guides</h3>
          <span className="record-count">{filteredGuides.length} guides found</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading guides...</div>
        ) : filteredGuides.length === 0 ? (
          <div className="empty-state">No guides found. Create your first guide!</div>
        ) : (
          <>
            {/* Table Header Labels */}
            <div className="premium-card" style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: '0 24px', marginBottom: '-10px', gridTemplateColumns: '160px 1.2fr 1.2fr 1.2fr 1.5fr 120px' }}>
              <div className="header-label" style={{ justifyContent: 'center' }}>Image</div>
              <div className="header-label">Guide Title</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Category</div>
              <div className="header-label">Subtitle</div>
              <div className="header-label">Description</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Actions</div>
            </div>

            {filteredGuides.map((item) => (
              <div key={item.id} className="premium-card" style={{ gridTemplateColumns: '160px 1.2fr 1.2fr 1.2fr 1.5fr 120px' }}>
                {/* Image */}
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title_en} className="premium-card-image" />
                  ) : (
                    <div className="premium-card-placeholder"><FiImage size={32} /></div>
                  )}
                </div>

                {/* Title and Translations */}
                <div className="lang-group">
                  <h4 className="premium-card-title">{item.title_en || "-"}</h4>
                  <div className="lang-item"><span className="lang-tag en">EN</span><span className="lang-value">{item.title_en || "-"}</span></div>
                  <div className="lang-item"><span className="lang-tag si">SI</span><span className="lang-value">{item.title_si || "-"}</span></div>
                  <div className="lang-item"><span className="lang-tag ta">TA</span><span className="lang-value">{item.title_ta || "-"}</span></div>
                </div>

                {/* Category */}
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <span className="recommendation-badge" style={{ background: '#e6f7ee', color: '#16a34a', padding: '6px 14px', borderRadius: '14px', fontWeight: '800', fontSize: '11px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FiTag size={12} />
                    {item.category || "General"}
                  </span>
                </div>

                {/* Subtitle */}
                <div className="guide-section">
                  <div className="guide-item"><span className="lang-tag en">EN</span><div className="guide-content">{item.subtitle_en || "-"}</div></div>
                  <div className="guide-item"><span className="lang-tag si">SI</span><div className="guide-content">{item.subtitle_si || "-"}</div></div>
                  <div className="guide-item"><span className="lang-tag ta">TA</span><div className="guide-content">{item.subtitle_ta || "-"}</div></div>
                </div>

                {/* Description/Tips */}
                <div className="guide-section">
                  <div className="guide-item"><span className="lang-tag en">EN</span><div className="guide-content">{item.tips_en || "-"}</div></div>
                  <div className="guide-item"><span className="lang-tag si">SI</span><div className="guide-content">{item.tips_si || "-"}</div></div>
                  <div className="guide-item"><span className="lang-tag ta">TA</span><div className="guide-content">{item.tips_ta || "-"}</div></div>
                </div>

                {/* Actions */}
                <div className="action-group" style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <button className="btn-outline-action edit" onClick={() => openEditModal(item)} title="Edit"><FiEdit2 size={16} /></button>
                  <button className="btn-outline-action delete" onClick={() => deleteGuide(item.id)} title="Delete"><FiTrash2 size={16} /></button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" style={{ overflowY: 'auto', padding: '40px 24px' }}>
          <div className="modal-card large" style={{ maxWidth: '800px', margin: 'auto' }}>
            <div className="modal-header">
              <h3>{editingGuide ? "Edit Farming Guide" : "Add Farming Guide"}</h3>
              <button className="modal-close-btn" onClick={closeModal}><FiX /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
              <div className="info-note" style={{ marginBottom: '24px', padding: '16px', background: '#e0f2fe', color: '#0369a1', borderRadius: '8px' }}>
                <FiInfo style={{ marginRight: '8px' }} />
                <strong>Note:</strong> Provide expert advice for different farming categories. Multi-language support is required for accessibility.
              </div>

              <div className="news-form-grid" style={{ marginBottom: '24px' }}>
                <div className="form-group">
                  <label>Select Category</label>
                  <select name="category" value={formData.category} onChange={handleChange} required>
                    <option value="">-- Choose Category --</option>
                    <option value="soil">Soil Management</option>
                    <option value="water">Water & Irrigation</option>
                    <option value="fertilizer">Fertilizer & Nutrition</option>
                    <option value="pest">Pest & Disease Control</option>
                    <option value="harvest">Harvesting & Post-Harvest</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Guide Image</label>
                  <label className="upload-box" style={{ padding: '10px', height: '44px' }}>
                    <FiUpload />
                    <span style={{ fontSize: '13px' }}>{imageFile ? imageFile.name : editingGuide ? "Change Image" : "Upload Image"}</span>
                    <input type="file" accept="image/*" onChange={handleImageSelect} hidden />
                  </label>
                </div>
              </div>

              {imagePreview && (
                <div style={{ marginBottom: '24px', textAlign: 'center' }}>
                  <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', height: '220px', borderRadius: '14px', border: '1px solid #e5e7eb', objectFit: 'cover' }} />
                </div>
              )}

              {renderSection("en", "Section 1: English (EN)")}
              {renderSection("si", "Section 2: Sinhala (SI)")}
              {renderSection("ta", "Section 3: Tamil (TA)")}

              <div className="modal-footer full-width" style={{ marginTop: '24px', borderTop: '1px solid #e5e7eb', paddingTop: '20px' }}>
                <button type="button" className="secondary-btn" onClick={closeModal}>Cancel</button>
                <button type="submit" className="primary-btn" disabled={submitting}>
                  {submitting ? "Saving..." : editingGuide ? "Update Guide" : "Create Guide"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default FarmingGuidePage;
