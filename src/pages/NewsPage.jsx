import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { FiEdit2, FiImage, FiSearch, FiTrash2, FiUpload, FiX } from "react-icons/fi";
import { MdOutlinePublishedWithChanges } from "react-icons/md";

const initialForm = {
  title: "",
  category: "",
  content: "",
  status: "draft",
  image_url: "",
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

  const fetchNews = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("news")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) {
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

  const openAddModal = () => {
    setEditingNews(null);
    setFormData(initialForm);
    setImageFile(null);
    setImagePreview("");
    setShowForm(true);
  };

  const openEditModal = (item) => {
    setEditingNews(item);
    setFormData({
      title: item.title || "",
      category: item.category || "",
      content: item.content || "",
      status: item.status || "draft",
      image_url: item.image_url || "",
    });
    setImageFile(null);
    setImagePreview(item.image_url || "");
    setShowForm(true);
  };

  const closeModal = () => {
    setShowForm(false);
    setEditingNews(null);
    setFormData(initialForm);
    setImageFile(null);
    setImagePreview("");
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

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const uploadImage = async () => {
    if (!imageFile) return formData.image_url || "";

    const fileExt = imageFile.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("news-images")
      .upload(filePath, imageFile);

    if (uploadError) {
      alert("Image upload failed");
      return formData.image_url || "";
    }

    const { data } = supabase.storage
      .from("news-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert("Title is required");
      return;
    }

    setSubmitting(true);

    let finalImageUrl = formData.image_url || "";

    if (imageFile) {
      finalImageUrl = await uploadImage();
    }

    if (editingNews) {
      const { error } = await supabase
        .from("news")
        .update({
          title: formData.title,
          category: formData.category,
          content: formData.content,
          status: formData.status,
          image_url: finalImageUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingNews.id);

      if (error) {
        alert("Failed to update news");
      } else {
        closeModal();
        fetchNews();
      }
    } else {
      const { error } = await supabase.from("news").insert([
        {
          title: formData.title,
          category: formData.category,
          content: formData.content,
          status: formData.status,
          image_url: finalImageUrl,
        },
      ]);

      if (error) {
        alert("Failed to add news");
      } else {
        closeModal();
        fetchNews();
      }
    }

    setSubmitting(false);
  };

  const deleteNews = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this news item?");
    if (!confirmed) return;

    const { error } = await supabase.from("news").delete().eq("id", id);

    if (error) {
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

        <button className="primary-btn" onClick={openAddModal}>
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
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredNews.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="news-thumb"
                        />
                      ) : (
                        <div className="news-thumb placeholder">
                          <FiImage />
                        </div>
                      )}
                    </td>

                    <td>
                      <div className="news-title-cell">
                        <strong>{item.title}</strong>
                        <p>{item.content ? item.content.slice(0, 70) : "No content"}</p>
                      </div>
                    </td>

                    <td>{item.category || "-"}</td>

                    <td>
                      <span
                        className={`status-badge ${
                          item.status === "published"
                            ? "published"
                            : "draft"
                        }`}
                      >
                        {item.status}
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

                        {item.status === "draft" ? (
                          <button
                            className="table-icon-btn publish"
                            onClick={() => publishNews(item.id)}
                            title="Publish"
                          >
                            <MdOutlinePublishedWithChanges />
                          </button>
                        ) : (
                          <button
                            className="table-icon-btn unpublish"
                            onClick={() => unpublishNews(item.id)}
                            title="Unpublish"
                          >
                            <FiX />
                          </button>
                        )}

                        <button
                          className="table-icon-btn delete"
                          onClick={() => deleteNews(item.id)}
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
              <h3>{editingNews ? "Edit News" : "Add News"}</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="news-form-grid">
              <div className="form-group full-width">
                <label>Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Enter news title"
                  value={formData.title}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  name="category"
                  placeholder="e.g. Weather, Guide, Alert"
                  value={formData.category}
                  onChange={handleChange}
                />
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

              <div className="form-group full-width">
                <label>Content</label>
                <textarea
                  name="content"
                  rows="6"
                  placeholder="Write the full news content..."
                  value={formData.content}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label>Upload Image</label>
                <label className="upload-box">
                  <FiUpload />
                  <span>Choose image</span>
                  <input type="file" accept="image/*" onChange={handleImageSelect} hidden />
                </label>
              </div>

              {imagePreview && (
                <div className="form-group full-width">
                  <label>Preview</label>
                  <img src={imagePreview} alt="Preview" className="preview-image" />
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

                <button type="submit" className="primary-btn" disabled={submitting}>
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