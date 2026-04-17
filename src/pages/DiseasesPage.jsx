import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import {
  FiEdit2,
  FiImage,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiX,
} from "react-icons/fi";

const initialForm = {
  disease_name: "",
  crop_name: "",
  risk_level: "Medium",
  description: "",
  symptoms: "",
  treatment: "",
  image_url: "",
};

const DiseasesPage = () => {
  const [diseases, setDiseases] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingDisease, setEditingDisease] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");

  const [formData, setFormData] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const fetchDiseases = async () => {
    setLoading(true);

    const [{ data: diseaseRows, error: diseaseError }, { data: cropRows }] =
      await Promise.all([
        supabase.from("diseases").select("*").order("created_at", { ascending: false }),
        supabase.from("crops").select("id, crop_name").order("crop_name", { ascending: true }),
      ]);

    if (!diseaseError) {
      setDiseases(diseaseRows || []);
    }

    setCrops(cropRows || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchDiseases();
  }, []);

  const filteredDiseases = useMemo(() => {
    return diseases.filter((item) => {
      const matchesSearch =
        item.disease_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.crop_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.symptoms?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesSeverity =
        severityFilter === "all" ? true : item.risk_level === severityFilter;

      return matchesSearch && matchesSeverity;
    });
  }, [diseases, searchTerm, severityFilter]);

  const resetForm = () => {
    setFormData(initialForm);
    setEditingDisease(null);
    setImageFile(null);
    setImagePreview("");
  };

  const openAddModal = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditModal = (item) => {
    setEditingDisease(item);
    setFormData({
      disease_name: item.disease_name || "",
      crop_name: item.crop_name || "",
      risk_level: item.risk_level || "Medium",
      description: item.description || "",
      symptoms: item.symptoms || "",
      treatment: item.treatment || "",
      image_url: item.image_url || "",
    });
    setImageFile(null);
    setImagePreview(item.image_url || "");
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
      .from("disease-images")
      .upload(filePath, imageFile);

    if (uploadError) {
      alert("Image upload failed");
      return formData.image_url || "";
    }

    const { data } = supabase.storage
      .from("disease-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.disease_name.trim()) {
      alert("Disease name is required");
      return;
    }

    setSubmitting(true);

    let finalImageUrl = formData.image_url || "";
    if (imageFile) {
      finalImageUrl = await uploadImage();
    }

    if (editingDisease) {
      const { error } = await supabase
        .from("diseases")
        .update({
          disease_name: formData.disease_name,
          crop_name: formData.crop_name,
          risk_level: formData.risk_level,
          description: formData.description,
          symptoms: formData.symptoms,
          treatment: formData.treatment,
          image_url: finalImageUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingDisease.id);

      if (error) {
        alert("Failed to update disease");
      } else {
        closeModal();
        fetchDiseases();
      }
    } else {
      const { error } = await supabase.from("diseases").insert([
        {
          disease_name: formData.disease_name,
          crop_name: formData.crop_name,
          risk_level: formData.risk_level,
          description: formData.description,
          symptoms: formData.symptoms,
          treatment: formData.treatment,
          image_url: finalImageUrl,
        },
      ]);

      if (error) {
        alert("Failed to add disease");
      } else {
        closeModal();
        fetchDiseases();
      }
    }

    setSubmitting(false);
  };

  const deleteDisease = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this disease record?"
    );
    if (!confirmed) return;

    const { error } = await supabase.from("diseases").delete().eq("id", id);

    if (error) {
      alert("Failed to delete disease");
    } else {
      fetchDiseases();
    }
  };

  return (
    <Layout
      title="Diseases Management"
      subtitle="Create and manage disease records, symptoms and treatment details."
    >
      <div className="page-toolbar">
        <div className="page-toolbar-left">
          <div className="filter-search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search disease, crop or symptoms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
          >
            <option value="all">All Severity</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <button className="primary-btn" onClick={openAddModal}>
          Add Disease
        </button>
      </div>

      <div className="table-card">
        <div className="card-header-row">
          <h3>All Disease Records</h3>
          <span className="record-count">{filteredDiseases.length} records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading disease data...</div>
        ) : filteredDiseases.length === 0 ? (
          <div className="empty-state">No disease records found.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Disease</th>
                  <th>Crop</th>
                  <th>Severity</th>
                  <th>Symptoms</th>
                  <th>Treatment</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDiseases.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.disease_name}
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
                        <strong>{item.disease_name}</strong>
                        <p>{item.description || "No description"}</p>
                      </div>
                    </td>

                    <td>{item.crop_name || "-"}</td>

                    <td>
                      <span
                        className={`recommendation-badge ${String(
                          item.risk_level
                        ).toLowerCase()}`}
                      >
                        {item.risk_level || "-"}
                      </span>
                    </td>

                    <td>
                      <div className="text-clamp-cell">
                        {item.symptoms || "-"}
                      </div>
                    </td>

                    <td>
                      <div className="text-clamp-cell">
                        {item.treatment || "-"}
                      </div>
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
                          onClick={() => deleteDisease(item.id)}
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
              <h3>{editingDisease ? "Edit Disease" : "Add Disease"}</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="news-form-grid disease-form">
              <div className="form-group">
                <label>Disease Name</label>
                <input
                  type="text"
                  name="disease_name"
                  placeholder="Enter disease name"
                  value={formData.disease_name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Related Crop</label>
                <select
                  name="crop_name"
                  value={formData.crop_name}
                  onChange={handleChange}
                >
                  <option value="">Select crop</option>
                  {crops.map((crop) => (
                    <option key={crop.id} value={crop.crop_name}>
                      {crop.crop_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Severity</label>
                <select
                  name="risk_level"
                  value={formData.risk_level}
                  onChange={handleChange}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="form-group">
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

              <div className="form-group full-width">
                <label>Short Description</label>
                <textarea
                  name="description"
                  rows="4"
                  placeholder="Write a short description..."
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label>Symptoms</label>
                <textarea
                  name="symptoms"
                  rows="4"
                  placeholder="Describe symptoms..."
                  value={formData.symptoms}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label>Treatment</label>
                <textarea
                  name="treatment"
                  rows="4"
                  placeholder="Write treatment / prevention..."
                  value={formData.treatment}
                  onChange={handleChange}
                />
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

                <button type="submit" className="primary-btn" disabled={submitting}>
                  {submitting
                    ? "Saving..."
                    : editingDisease
                    ? "Update Disease"
                    : "Save Disease"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default DiseasesPage;