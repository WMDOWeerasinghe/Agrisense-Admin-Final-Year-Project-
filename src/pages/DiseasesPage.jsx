import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { FiEdit2, FiSearch, FiTrash2, FiX, FiChevronDown, FiChevronRight, FiImage } from "react-icons/fi";

const initialForm = {
  crop_id: "",
  disease_name_en: "", crop_name_en: "", severity_en: "Medium", symptoms_en: "", treatment_en: "",
  disease_name_si: "", crop_name_si: "", severity_si: "Medium", symptoms_si: "", treatment_si: "",
  disease_name_ta: "", crop_name_ta: "", severity_ta: "Medium", symptoms_ta: "", treatment_ta: "",
};

const DiseasesPage = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingCropId, setEditingCropId] = useState(null);
  const [editingDiseaseIndex, setEditingDiseaseIndex] = useState(null);
  const [editingDiseaseId, setEditingDiseaseId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");

  const [formData, setFormData] = useState(initialForm);
  const [openSection, setOpenSection] = useState("en");

  const fetchDiseases = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("crops")
      .select(`
        id,
        crop_name_en,
        crop_name_si,
        crop_name_ta,
        image_url,
        crop_diseases (
          id,
          severity,
          disease_name_en, disease_name_si, disease_name_ta,
          symptoms_en, symptoms_si, symptoms_ta,
          treatment_en, treatment_si, treatment_ta
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch diseases error:", error);
      alert(`Failed to load diseases`);
    } else {
      setCrops(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchDiseases();
  }, []);

  const filteredCrops = useMemo(() => {
    return crops.filter((crop) => {
      const cName = (crop.crop_name_en || "").toLowerCase();
      const matchesSearch =
        cName.includes(searchTerm.toLowerCase()) ||
        crop.crop_diseases?.some((d) =>
          d.disease_name_en?.toLowerCase().includes(searchTerm.toLowerCase())
        );

      return matchesSearch;
    });
  }, [crops, searchTerm]);

  const resetForm = () => {
    setFormData(initialForm);
    setEditingCropId(null);
    setEditingDiseaseIndex(null);
    setEditingDiseaseId(null);
    setOpenSection("en");
  };

  const openAddModal = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditModal = (crop, diseaseIndex) => {
    setEditingCropId(crop.id);
    setEditingDiseaseIndex(diseaseIndex);

    const d = crop.crop_diseases[diseaseIndex] || {};
    setEditingDiseaseId(d.id);

    setFormData({
      disease_name_en: d.disease_name_en || "",
      crop_name_en: crop.crop_name_en || "",
      severity_en: d.severity || "Medium",
      symptoms_en: d.symptoms_en || "",
      treatment_en: d.treatment_en || "",

      disease_name_si: d.disease_name_si || "",
      crop_name_si: crop.crop_name_si || "",
      severity_si: d.severity || "Medium",
      symptoms_si: d.symptoms_si || "",
      treatment_si: d.treatment_si || "",

      disease_name_ta: d.disease_name_ta || "",
      crop_name_ta: crop.crop_name_ta || "",
      severity_ta: d.severity || "Medium",
      symptoms_ta: d.symptoms_ta || "",
      treatment_ta: d.treatment_ta || "",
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
    if (!editingDiseaseId && !formData.crop_id) {
       alert("Please select a crop.");
       return;
    }
    
    setSubmitting(true);
    const payload = {
      severity: formData.severity_en || "Medium",
      disease_name_en: formData.disease_name_en,
      disease_name_si: formData.disease_name_si,
      disease_name_ta: formData.disease_name_ta,
      symptoms_en: formData.symptoms_en,
      symptoms_si: formData.symptoms_si,
      symptoms_ta: formData.symptoms_ta,
      treatment_en: formData.treatment_en,
      treatment_si: formData.treatment_si,
      treatment_ta: formData.treatment_ta,
    };
    
    let error;
    if (editingDiseaseId) {
      const res = await supabase.from('crop_diseases').update(payload).eq('id', editingDiseaseId);
      error = res.error;
    } else {
      payload.crop_id = formData.crop_id;
      const res = await supabase.from('crop_diseases').insert([payload]);
      error = res.error;
    }

    setSubmitting(false);
    
    if(error) {
       alert(`Failed to ${editingDiseaseId ? 'update' : 'add'} disease: ` + error.message);
    } else {
       closeModal();
       fetchDiseases();
    }
  };

  const deleteDisease = async (id) => {
    if(!window.confirm("Are you sure you want to delete this disease?")) return;
    const { error } = await supabase.from('crop_diseases').delete().eq('id', id);
    if(error) alert("Failed to delete disease");
    else fetchDiseases();
  };

  const renderSection = (langCode, langName) => {
    const suffix = `_${langCode}`;
    const isOpen = openSection === langCode;

    // Determine specific labels based on language
    const isEn = langCode === "en";
    const isSi = langCode === "si";
    
    const severityLabel = isEn ? "Severity(EN)" : isSi ? "Severity(SI)" : "Severity(TA)";
    const symptomsLabel = isEn ? "Symptoms" : isSi ? "Symptoms" : "Symptoms";
    const treatmentLabel = isEn ? "Treatment (EN)" : isSi ? "Treatment(SI)" : "Treatment(TA)";

    return (
      <div style={{ marginBottom: '16px', border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>
        <div 
          style={{ padding: '16px 20px', background: isOpen ? '#f0fdf4' : '#f9fafb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', borderBottom: isOpen ? '1px solid #e5e7eb' : 'none' }}
          onClick={() => setOpenSection(isOpen ? null : langCode)}
        >
          <h4 style={{ margin: 0, color: isOpen ? '#16a34a' : '#374151', fontSize: '16px', fontWeight: '600' }}>{langName}</h4>
          {isOpen ? <FiChevronDown size={20} color="#16a34a" /> : <FiChevronRight size={20} color="#6b7280" />}
        </div>
        
        {isOpen && (
          <div style={{ padding: '24px', background: '#fff' }}>
            <div className="news-form-grid disease-form">
              <div className="form-group full-width">
                <label>Disease Name</label>
                <input type="text" name={`disease_name${suffix}`} value={formData[`disease_name${suffix}`]} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label>{severityLabel}</label>
                <select name={`severity${suffix}`} value={formData[`severity${suffix}`]} onChange={handleChange}>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label>{symptomsLabel}</label>
                <textarea name={`symptoms${suffix}`} value={formData[`symptoms${suffix}`]} onChange={handleChange} rows="3" />
              </div>

              <div className="form-group full-width">
                <label>{treatmentLabel}</label>
                <textarea name={`treatment${suffix}`} value={formData[`treatment${suffix}`]} onChange={handleChange} rows="3" />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Layout
      title="Diseases Management"
      subtitle="View disease records linked from crops. Editing is done via Crop Management."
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

        <button className="add-btn" style={{ border: 'none', padding: '10px 20px', cursor: 'pointer', fontWeight: 'bold' }} onClick={openAddModal}>
          + Add Disease
        </button>
      </div>

      <div className="table-card">
        <div className="card-header-row">
          <h3>All Disease Records</h3>
          <span className="record-count">{filteredCrops.length} crop records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading disease data...</div>
        ) : filteredCrops.length === 0 ? (
          <div className="empty-state">No disease records found.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Crop Image</th>
                  <th>Crop Name (EN/SI/TA)</th>
                  <th>Disease Name (EN/SI/TA)</th>
                  <th>Severity</th>
                  <th>Symptoms (EN/SI/TA)</th>
                  <th>Treatment (EN/SI/TA)</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCrops.map((crop) => {
                  const diseases = crop.crop_diseases || [];
                  
                  return diseases.length > 0 ? (
                    diseases.map((disease, index) => (
                      <tr key={disease.id || index}>
                        {index === 0 && (
                          <td rowSpan={diseases.length} style={{ verticalAlign: 'middle', textAlign: 'center' }}>
                            {crop.image_url ? (
                              <img src={crop.image_url} style={{ width: "120px", height: "120px", objectFit: "cover", borderRadius: "14px", border: "1px solid #e5e7eb" }} />
                            ) : (
                              <div style={{ width: "120px", height: "120px", borderRadius: "14px", background: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af", margin: "auto" }}>
                                <FiImage size={32} />
                              </div>
                            )}
                          </td>
                        )}

                        {index === 0 && (
                          <td rowSpan={diseases.length} style={{ verticalAlign: 'middle' }}>
                            <strong style={{ fontSize: '14px', color: '#111827' }}>{crop.crop_name_en || "-"}</strong>
                            <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>{crop.crop_name_si || "-"}</div>
                            <div style={{ fontSize: '13px', color: '#6b7280' }}>{crop.crop_name_ta || "-"}</div>
                          </td>
                        )}

                        <td style={{ verticalAlign: 'middle' }}>
                          <strong style={{ fontSize: '14px', color: '#111827' }}>{disease.disease_name_en || "-"}</strong>
                          <div style={{ fontSize: '13px', color: '#4b5563', marginTop: '4px' }}>{disease.disease_name_si || "-"}</div>
                          <div style={{ fontSize: '13px', color: '#4b5563' }}>{disease.disease_name_ta || "-"}</div>
                        </td>

                        <td style={{ verticalAlign: 'middle', textAlign: 'center' }}>
                          <span className={`recommendation-badge ${disease.severity?.toLowerCase() || 'medium'}`} style={{ padding: '6px 12px', borderRadius: '12px', fontWeight: 'bold', fontSize: '12px' }}>
                            {disease.severity || "Medium"}
                          </span>
                        </td>

                        <td style={{ verticalAlign: 'middle' }}>
                          <div style={{ fontSize: '13px', lineHeight: '1.6', color: '#374151' }}>
                            <div><strong style={{color:'#16a34a'}}>EN:</strong> {disease.symptoms_en || "-"}</div>
                            <div style={{marginTop:'4px'}}><strong style={{color:'#16a34a'}}>SI:</strong> {disease.symptoms_si || "-"}</div>
                            <div style={{marginTop:'4px'}}><strong style={{color:'#16a34a'}}>TA:</strong> {disease.symptoms_ta || "-"}</div>
                          </div>
                        </td>
                        <td style={{ verticalAlign: 'middle' }}>
                          <div style={{ fontSize: '13px', lineHeight: '1.6', color: '#374151' }}>
                            <div><strong style={{color:'#16a34a'}}>EN:</strong> {disease.treatment_en || "-"}</div>
                            <div style={{marginTop:'4px'}}><strong style={{color:'#16a34a'}}>SI:</strong> {disease.treatment_si || "-"}</div>
                            <div style={{marginTop:'4px'}}><strong style={{color:'#16a34a'}}>TA:</strong> {disease.treatment_ta || "-"}</div>
                          </div>
                        </td>

                        <td style={{ verticalAlign: 'middle' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                            <button className="icon-btn-v2 edit" onClick={() => openEditModal(crop, index)} title="Edit">
                              <FiEdit2 size={15} />
                            </button>
                            <button className="icon-btn-v2 delete" onClick={() => deleteDisease(disease.id)} title="Delete">
                              <FiTrash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr key={crop.id}>
                      <td style={{ verticalAlign: 'middle', textAlign: 'center' }}>
                        {crop.image_url ? (
                          <img src={crop.image_url} style={{ width: "120px", height: "120px", objectFit: "cover", borderRadius: "14px", border: "1px solid #e5e7eb" }} />
                        ) : (
                          <div style={{ width: "120px", height: "120px", borderRadius: "14px", background: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af", margin: "auto" }}>
                            <FiImage size={32} />
                          </div>
                        )}
                      </td>
                      <td style={{ verticalAlign: 'middle' }}>
                        <strong style={{ fontSize: '14px', color: '#111827' }}>{crop.crop_name_en || "-"}</strong>
                        <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>{crop.crop_name_si || "-"}</div>
                        <div style={{ fontSize: '13px', color: '#6b7280' }}>{crop.crop_name_ta || "-"}</div>
                      </td>
                      <td colSpan="5" style={{ verticalAlign: 'middle', textAlign: 'center', color: '#6b7280' }}>
                        No diseases added
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" style={{ overflowY: 'auto', padding: '40px 24px' }}>
          <div className="modal-card large" style={{ maxWidth: '800px', margin: 'auto' }}>
            <div className="modal-header">
              <h3>View Disease Details</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
              <div className="info-note" style={{ marginBottom: '24px', padding: '16px', background: '#e0f2fe', color: '#0369a1', borderRadius: '8px' }}>
                <strong>Note:</strong> You can {editingDiseaseId ? "edit" : "add"} disease details directly here.
              </div>

              {!editingDiseaseId && (
                <div className="form-group full-width" style={{ marginBottom: '24px' }}>
                  <label>Select Crop</label>
                  <select name="crop_id" value={formData.crop_id} onChange={handleChange} required style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}>
                    <option value="">-- Choose Crop --</option>
                    {crops.map(c => (
                      <option key={c.id} value={c.id}>{c.crop_name_en}</option>
                    ))}
                  </select>
                </div>
              )}

              {renderSection("en", "Section 1: English (EN)")}
              {renderSection("si", "Section 2: Sinhala (SI)")}
              {renderSection("ta", "Section 3: Tamil (TA)")}

              <div className="modal-footer full-width" style={{ marginTop: '24px' }}>
                <button type="button" className="secondary-btn" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn" disabled={submitting}>
                  {submitting ? "Updating..." : "Update Disease"}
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