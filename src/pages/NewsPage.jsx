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
  FiEye,
  FiCheckCircle,
  FiChevronRight
} from "react-icons/fi";
import { MdOutlinePublishedWithChanges } from "react-icons/md";

const initialForm = {
  title_en: "",
  title_si: "",
  title_ta: "",
  content_en: "",
  content_si: "",
  content_ta: "",
  category: "",
  status: "draft",
  image_url: null,
};

const NewsPage = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastUpdatedId, setLastUpdatedId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingNews, setEditingNews] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const [formData, setFormData] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [activeLangs, setActiveLangs] = useState({});

  const fetchNews = async (silent = false) => {
    if (!silent) setLoading(true);

    const { data, error } = await supabase
      .from("news")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch news error:", error);
      alert("Failed to load news");
    } else {
      setNews(data || []);
    }
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchNews();
  }, []);

  useEffect(() => {
    if (lastUpdatedId) {
      const timer = setTimeout(() => setLastUpdatedId(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastUpdatedId]);

  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      const matchesSearch =
        item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ? true : item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [news, searchTerm, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const resetFormState = () => {
    setEditingNews(null);
    setFormData(initialForm);
    setImageFile(null);
    setImagePreview("");
  };

  const openAddModal = () => {
    resetFormState();
    setShowForm(true);
  };

  const openEditModal = (item) => {
    setEditingNews(item);
    setFormData({
      title_en: item.title_en || "",
      title_si: item.title_si || "",
      title_ta: item.title_ta || "",
      content_en: item.content_en || "",
      content_si: item.content_si || "",
      content_ta: item.content_ta || "",
      category: item.category || "",
      status: item.status || "draft",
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
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      alert("Please select a JPG, PNG, or WEBP image.");
      return;
    }

    const maxSizeInMb = 5;
    if (file.size > maxSizeInMb * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const uploadImage = async () => {
    if (!imageFile) {
      return formData.image_url || null;
    }

    const fileExt = imageFile.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    console.log("Uploading image to:", filePath);

    const { error: uploadError } = await supabase.storage
      .from("news-images")
      .upload(filePath, imageFile, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      throw new Error(uploadError.message || "Image upload failed");
    }

    const { data: publicUrlData } = supabase.storage
      .from("news-images")
      .getPublicUrl(filePath);

    const publicUrl = publicUrlData?.publicUrl || null;

    if (!publicUrl) {
      throw new Error("Could not generate public image URL");
    }

    console.log("Public image URL:", publicUrl);
    return publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title_en.trim()) {
      alert("English title is required");
      return;
    }
    setSubmitting(true);

    try {
      let finalImageUrl = formData.image_url || null;

      if (imageFile) {
        finalImageUrl = await uploadImage();
      }

      const payload = {
        title_en: formData.title_en,
        title_si: formData.title_si,
        title_ta: formData.title_ta,
        content_en: formData.content_en,
        content_si: formData.content_si,
        content_ta: formData.content_ta,
        category: formData.category,
        status: formData.status,
        image_url: finalImageUrl,
      };

      console.log("Saving payload:", payload);

      let resultId = editingNews?.id;
      if (editingNews) {
        const { error } = await supabase
          .from("news")
          .update({
            ...payload,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingNews.id);

        if (error) {
          console.error("Update news error:", error);
          throw new Error(error.message || "Failed to update news");
        }
      } else {
        const { data, error } = await supabase.from("news").insert([payload]).select().single();

        if (error) {
          console.error("Insert news error:", error);
          throw new Error(error.message || "Failed to add news");
        }
        if (data) resultId = data.id;
      }

      closeModal();
      setLastUpdatedId(resultId);
      fetchNews(true);
    } catch (err) {
      console.error(err);
      alert(err.message || "Something went wrong while saving news");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteNews = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this news item?"
    );
    if (!confirmed) return;

    const { error } = await supabase.from("news").delete().eq("id", id);

    if (error) {
      console.error("Delete news error:", error);
      alert("Failed to delete news");
    } else {
      fetchNews();
    }
  };

  const publishNews = async (id) => {
    const { error } = await supabase
      .from("news")
      .update({
        status: "published",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      console.error("Publish news error:", error);
      alert("Failed to publish news");
    } else {
      fetchNews();
    }
  };

  const unpublishNews = async (id) => {
    const { error } = await supabase
      .from("news")
      .update({
        status: "draft",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      console.error("Unpublish news error:", error);
      alert("Failed to unpublish news");
    } else {
      fetchNews();
    }
  };

  return (
    <Layout
      title="News Management"
      subtitle="Create, edit, publish and manage agriculture news content."
    >
      <div className="page-toolbar">
        <div className="page-toolbar-left">
          <div className="filter-search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search by title or category..."
              className="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>

        <button className="add-btn" onClick={openAddModal}>
          + Add News
        </button>
      </div>

      <div className="premium-card-list">
        <div className="card-header-row" style={{ margin: 0, padding: '0 24px' }}>
          <h3>All News Articles</h3>
          <span className="record-count">{filteredNews.length} records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading news data...</div>
        ) : filteredNews.length === 0 ? (
          <div className="empty-state">No news records found.</div>
        ) : (
          <>
            {/* Table Header Labels */}
            <div className="premium-card" style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: '0 24px', marginBottom: '-10px', gridTemplateColumns: '160px 1.5fr 1fr 1fr 1fr 140px' }}>
              <div className="header-label" style={{ justifyContent: 'center' }}>Image</div>
              <div className="header-label">Article Title</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Category</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Status</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Date</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Actions</div>
            </div>

            {filteredNews.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item) => (
              <div key={item.id} className={`premium-card ${lastUpdatedId === item.id ? 'highlight-updated' : ''}`} style={{ gridTemplateColumns: '160px 1.5fr 1fr 1fr 1fr 140px' }}>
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
                  <div className="lang-item">
                    <span className="lang-tag en">EN</span>
                    <span className="lang-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '250px' }}>{item.title_en || "-"}</span>
                  </div>
                  <div className="lang-item">
                    <span className="lang-tag si">SI</span>
                    <span className="lang-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '250px' }}>{item.title_si || "-"}</span>
                  </div>
                  <div className="lang-item">
                    <span className="lang-tag ta">TA</span>
                    <span className="lang-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '250px' }}>{item.title_ta || "-"}</span>
                  </div>
                </div>

                {/* Category */}
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: '600', color: '#475569', textTransform: 'capitalize' }}>
                  {item.category || "General"}
                </div>

                {/* Status */}
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <span className={`status-pill ${item.status === 'published' ? 'published' : 'draft'}`} style={{ padding: '6px 12px', borderRadius: '12px', fontWeight: '800', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {item.status === 'published' ? <FiCheckCircle size={14} /> : null}
                    {item.status?.toUpperCase()}
                  </span>
                </div>

                {/* Created Date */}
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#64748b', fontSize: '13px' }}>
                  {item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "-"}
                </div>

                {/* Actions */}
                <div className="action-group" style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <button className="btn-outline-action edit" onClick={() => openEditModal(item)} title="Edit"><FiEdit2 size={16} /></button>
                  {item.status === "draft" ? (
                    <button className="btn-outline-action edit" style={{ color: '#2563eb' }} onClick={() => publishNews(item.id)} title="Publish"><FiEye size={16} /></button>
                  ) : (
                    <button className="btn-outline-action edit" style={{ color: '#64748b' }} onClick={() => unpublishNews(item.id)} title="Unpublish"><FiEye size={16} /></button>
                  )}
                  <button className="btn-outline-action delete" onClick={() => deleteNews(item.id)} title="Delete"><FiTrash2 size={16} /></button>
                </div>
              </div>
            ))}
            
            <div className="pagination-footer" style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 24px 24px' }}>
               <div style={{ fontSize: '13px', color: '#64748b' }}>
                 Showing {Math.min(filteredNews.length, (currentPage - 1) * itemsPerPage + 1)} to {Math.min(currentPage * itemsPerPage, filteredNews.length)} of {filteredNews.length} articles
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
                 {[...Array(Math.ceil(filteredNews.length / itemsPerPage))].map((_, i) => (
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
                   disabled={currentPage === Math.ceil(filteredNews.length / itemsPerPage)} 
                   onClick={() => setCurrentPage(prev => prev + 1)}
                   style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', cursor: currentPage === Math.ceil(filteredNews.length / itemsPerPage) ? 'not-allowed' : 'pointer' }}
                 >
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
              <h3>{editingNews ? "Edit News" : "Add News"}</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="news-form-grid">
              <div className="form-group full-width">
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="">Select Category</option>
                  <option value="agriculture">Agriculture</option>
                  <option value="weather">Weather</option>
                  <option value="market">Market</option>
                  <option value="advisory">Advisory</option>
                </select>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>

              {/* ----------- ENGLISH ----------- */}
              <div className="form-group full-width">
                <label>Title (English)</label>
                <input
                  type="text"
                  name="title_en"
                  value={formData.title_en}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label>Content (English)</label>
                <textarea
                  name="content_en"
                  rows="4"
                  value={formData.content_en}
                  onChange={handleChange}
                />
              </div>

              {/* ----------- SINHALA ----------- */}
              <div className="form-group full-width">
                <label>Title (Sinhala)</label>
                <input
                  type="text"
                  name="title_si"
                  value={formData.title_si}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label>Content (Sinhala)</label>
                <textarea
                  name="content_si"
                  rows="4"
                  value={formData.content_si}
                  onChange={handleChange}
                />
              </div>

              {/* ----------- TAMIL ----------- */}
              <div className="form-group full-width">
                <label>Title (Tamil)</label>
                <input
                  type="text"
                  name="title_ta"
                  value={formData.title_ta}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label>Content (Tamil)</label>
                <textarea
                  name="content_ta"
                  rows="4"
                  value={formData.content_ta}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label>Upload Image</label>
                <label className="upload-box">
                  <FiUpload />
                  <span>Choose image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    hidden
                  />
                </label>
              </div>

              {imagePreview && (
                <div className="form-group full-width">
                  <label>Preview</label>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="preview-image"
                  />
                </div>
              )}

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
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingNews
                      ? "Update News"
                      : "Save News"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default NewsPage;