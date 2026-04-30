import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { FiEdit2, FiSearch, FiTrash2, FiX } from "react-icons/fi";

const initialForm = {
  disease_name: "",
  crop_name: "",
  risk_level: "Medium",
  symptoms: "",
  treatment: "",
};

const DiseasesPage = () => {
  const [diseases, setDiseases] = useState([]);
  const [crops, setCrops] = useState([]); // kept (not removed)
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false); // kept
  const [editingDisease, setEditingDisease] = useState(null); // kept

  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all"); // kept

  const [formData, setFormData] = useState(initialForm); // kept

  // ✅ ONLY THIS FUNCTION CHANGED (NO BACKEND CHANGE)
  const fetchDiseases = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("crops")
      .select(`
        id,
        crop_name,
        image_url,
        crop_diseases (
          id,
          disease_name,
          severity,
          symptoms,
          treatment
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch diseases error:", error);
      alert(`Failed to load diseases`);
    } else {
      setDiseases(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchDiseases();
  }, []);

  // ✅ FILTER UPDATED FOR NEW STRUCTURE
  const filteredDiseases = useMemo(() => {
    return diseases.filter((crop) => {
      const matchesSearch =
        crop.crop_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        crop.crop_diseases?.some((d) =>
          d.disease_name?.toLowerCase().includes(searchTerm.toLowerCase())
        );

      return matchesSearch;
    });
  }, [diseases, searchTerm]);

  // --------- BELOW KEPT SAME (NOT REMOVED) ---------
  const resetForm = () => {
    setFormData(initialForm);
    setEditingDisease(null);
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
      symptoms: item.symptoms || "",
      treatment: item.treatment || "",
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
    alert("Disabled: diseases are managed from Crop Page");
  };

  const deleteDisease = async () => {
    alert("Disabled: diseases are managed from Crop Page");
  };

  // --------- UI ---------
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
              placeholder="Search disease or crop..."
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
                  <th>Crop Image</th>
                  <th>Crop Name</th>
                  <th>Total</th>
                  <th>Disease</th>
                  <th>Severity</th>
                  <th>Symptoms</th>
                  <th>Treatment</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDiseases.map((crop) =>
                  crop.crop_diseases?.length > 0 ? (
                    crop.crop_diseases.map((disease, index) => (
                      <tr key={disease.id}>
                        {index === 0 && (
                          <td rowSpan={crop.crop_diseases.length}>
                            {crop.image_url ? (
                              <img
                                src={crop.image_url}
                                style={{
                                  width: "50px",
                                  height: "50px",
                                  objectFit: "cover",
                                  borderRadius: "6px",
                                }}
                              />
                            ) : "-"}
                          </td>
                        )}

                        {index === 0 && (
                          <td rowSpan={crop.crop_diseases.length}>
                            {crop.crop_name}
                          </td>
                        )}

                        {index === 0 && (
                          <td rowSpan={crop.crop_diseases.length}>
                            {crop.crop_diseases.length}
                          </td>
                        )}

                        <td>{disease.disease_name}</td>

                        <td>
                          <span
                            className={`recommendation-badge ${disease.severity.toLowerCase()}`}
                          >
                            {disease.severity}
                          </span>
                        </td>

                        <td>{disease.symptoms}</td>
                        <td>{disease.treatment}</td>

                        <td>
                          <div className="action-buttons">
                            <button
                              className="table-icon-btn"
                              onClick={() => openEditModal(disease)}
                            >
                              <FiEdit2 />
                            </button>

                            <button
                              className="table-icon-btn delete"
                              onClick={() => deleteDisease(disease.id)}
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr key={crop.id}>
                      <td>
                        {crop.image_url ? (
                          <img src={crop.image_url} style={{ width: "50px" }} />
                        ) : "-"}
                      </td>
                      <td>{crop.crop_name}</td>
                      <td>0</td>
                      <td colSpan="5">No diseases added</td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* FORM KEPT (but disabled logic) */}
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
                <input type="text" value={formData.disease_name} readOnly />
              </div>

              <div className="form-group">
                <label>Related Crop</label>
                <input type="text" value={formData.crop_name} readOnly />
              </div>

              <div className="form-group">
                <label>Severity</label>
                <input type="text" value={formData.risk_level} readOnly />
              </div>

              <div className="form-group full-width">
                <label>Symptoms</label>
                <textarea value={formData.symptoms} readOnly />
              </div>

              <div className="form-group full-width">
                <label>Treatment</label>
                <textarea value={formData.treatment} readOnly />
              </div>

              <div className="modal-footer full-width">
                <button type="button" className="secondary-btn" onClick={closeModal}>
                  Close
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