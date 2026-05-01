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
  FiCheckCircle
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

  const [showForm, setShowForm] = useState(false);
  const [editingNews, setEditingNews] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [formData, setFormData] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [activeLangs, setActiveLangs] = useState({});

  const fetchNews = async () => {
    setLoading(true);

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

    setLoading(false);
  };

  useEffect(() => {
    fetchNews();
  }, []);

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
        const { error } = await supabase.from("news").insert([payload]);

        if (error) {
          console.error("Insert news error:", error);
          throw new Error(error.message || "Failed to add news");
        }
      }

      closeModal();
      fetchNews();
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

        <button className="add-btn" style={{ border: 'none', padding: '10px 20px', cursor: 'pointer', fontWeight: 'bold' }} onClick={openAddModal}>
          Add News
        </button>
      </div>

      <div className="table-card">
        <div className="card-header-row">
          <h3>All News Articles</h3>
          <span className="record-count">{filteredNews.length} records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading news data...</div>
        ) : filteredNews.length === 0 ? (
          <div className="empty-state">No news records found.</div>
        ) : (
          <div className="news-list" style={{ marginTop: '16px' }}>
            {/* Grid Header */}
            <div className="news-grid-row" style={{ padding: '0 20px 12px 20px', fontSize: '13px', fontWeight: 'bold', color: '#6b7280' }}>
              <div></div> {/* Empty space for left content */}
              <div style={{ textAlign: 'center' }}>Category</div>
              <div style={{ textAlign: 'center' }}>Status</div>
              <div style={{ textAlign: 'center' }}>Created</div>
              <div style={{ textAlign: 'center' }}>Actions</div>
            </div>

            {filteredNews.map((item) => {
              const currentLang = activeLangs[item.id] || 'en';
              const displayTitle = currentLang === 'si' ? item.title_si : currentLang === 'ta' ? item.title_ta : item.title_en;
              const displayContent = currentLang === 'si' ? item.content_si : currentLang === 'ta' ? item.content_ta : item.content_en;

              return (
              <div key={item.id} className="news-card-v2 news-grid-row">
                {/* Left Side: Image + Details */}
                <div style={{ display: 'flex', gap: '16px', minWidth: 0 }}>
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title_en} className="news-img-v2" />
                  ) : (
                    <div className="news-img-v2" style={{ background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FiImage size={24} color="#9ca3af" />
                    </div>
                  )}
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, justifyContent: 'center' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '15px', color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {currentLang.toUpperCase()}: {displayTitle || "(No translation available)"}
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span 
                        onClick={() => setActiveLangs(prev => ({...prev, [item.id]: 'en'}))}
                        style={{ cursor: 'pointer', fontSize: '11px', background: currentLang === 'en' ? '#e6f7ee' : '#f3f4f6', color: currentLang === 'en' ? '#16a34a' : '#9ca3af', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', transition: '0.2s' }}>
                        EN
                      </span>
                      <span 
                        onClick={() => setActiveLangs(prev => ({...prev, [item.id]: 'si'}))}
                        style={{ cursor: 'pointer', fontSize: '11px', background: currentLang === 'si' ? '#e6f7ee' : '#f3f4f6', color: currentLang === 'si' ? '#16a34a' : '#9ca3af', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', transition: '0.2s' }}>
                        SI
                      </span>
                      <span 
                        onClick={() => setActiveLangs(prev => ({...prev, [item.id]: 'ta'}))}
                        style={{ cursor: 'pointer', fontSize: '11px', background: currentLang === 'ta' ? '#e6f7ee' : '#f3f4f6', color: currentLang === 'ta' ? '#16a34a' : '#9ca3af', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', transition: '0.2s' }}>
                        TA
                      </span>
                    </div>

                    <div style={{ fontSize: '13px', color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {displayContent || "-"}
                    </div>
                  </div>
                </div>

                {/* Columns */}
                <div style={{ textAlign: 'center', fontSize: '14px', color: '#374151', fontWeight: '500' }}>
                  {item.category || "-"}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <span className={`status-pill ${item.status === 'published' ? 'published' : 'draft'}`}>
                    {item.status === 'published' ? <FiCheckCircle size={14} /> : null}
                    {item.status}
                  </span>
                </div>

                <div style={{ textAlign: 'center', fontSize: '13px', color: '#374151', fontWeight: '500' }}>
                  {item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "-"}
                </div>

                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  <button className="icon-btn-v2 edit" onClick={() => openEditModal(item)} title="Edit"><FiEdit2 size={15} /></button>
                  {item.status === "draft" ? (
                    <button className="icon-btn-v2 view" onClick={() => publishNews(item.id)} title="Publish"><FiEye size={15} /></button>
                  ) : (
                    <button className="icon-btn-v2 view" onClick={() => unpublishNews(item.id)} title="Unpublish"><FiEye size={15} /></button>
                  )}
                  <button className="icon-btn-v2 delete" onClick={() => deleteNews(item.id)} title="Delete"><FiTrash2 size={15} /></button>
                </div>
              </div>
            )})}
          </div>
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