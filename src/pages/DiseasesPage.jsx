import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { FiEdit2, FiSearch, FiTrash2, FiX, FiChevronDown, FiChevronRight, FiImage, FiShield } from "react-icons/fi";
import { PiLeafFill } from "react-icons/pi";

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

        <button className="add-btn" onClick={openAddModal}>
          + Add Disease
        </button>
      </div>

      <div className="premium-card-list">
        <div className="card-header-row" style={{ margin: 0, padding: '0 24px' }}>
          <h3>All Disease Records</h3>
          <span className="record-count">{filteredCrops.length} crop records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading disease data...</div>
        ) : filteredCrops.length === 0 ? (
          <div className="empty-state">No disease records found.</div>
        ) : (
          <>
            {/* Table Header Labels */}
            <div className="premium-card" style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: '0 24px', marginBottom: '-10px', gridTemplateColumns: '160px 1.2fr 1.2fr 0.8fr 1.5fr 1.5fr 120px' }}>
              <div className="header-label" style={{ justifyContent: 'center' }}>Crop Image</div>
              <div className="header-label">Crop Name</div>
              <div className="header-label">Disease Name</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Severity</div>
              <div className="header-label">Symptoms</div>
              <div className="header-label">Treatment</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Actions</div>
            </div>

            {filteredCrops.map((crop) => {
              const diseases = crop.crop_diseases || [];
              
              if (diseases.length === 0) return (
                <div key={crop.id} className="premium-card" style={{ gridTemplateColumns: '160px 1.2fr 1fr' }}>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    {crop.image_url ? (
                      <img src={crop.image_url} alt={crop.crop_name_en} className="premium-card-image" />
                    ) : (
                      <div className="premium-card-placeholder"><FiImage size={32} /></div>
                    )}
                  </div>
                  <div className="lang-group">
                    <h4 className="premium-card-title">{crop.crop_name_en || "-"}</h4>
                    <div className="lang-item"><span className="lang-tag en">EN</span><span className="lang-value">{crop.crop_name_en || "-"}</span></div>
                    <div className="lang-item"><span className="lang-tag si">SI</span><span className="lang-value">{crop.crop_name_si || "-"}</span></div>
                    <div className="lang-item"><span className="lang-tag ta">TA</span><span className="lang-value">{crop.crop_name_ta || "-"}</span></div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', color: '#94a3b8', fontStyle: 'italic' }}>
                    No diseases added yet
                  </div>
                </div>
              );

              return diseases.map((disease, idx) => (
                <div key={disease.id || `${crop.id}-${idx}`} className="premium-card" style={{ gridTemplateColumns: '160px 1.2fr 1.2fr 0.8fr 1.5fr 1.5fr 120px' }}>
                  {/* Image */}
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    {idx === 0 ? (
                      crop.image_url ? (
                        <img src={crop.image_url} alt={crop.crop_name_en} className="premium-card-image" />
                      ) : (
                        <div className="premium-card-placeholder"><FiImage size={32} /></div>
                      )
                    ) : <div style={{ width: '160px' }}></div>}
                  </div>

                  {/* Crop Name */}
                  <div className="lang-group">
                    {idx === 0 ? (
                      <>
                        <h4 className="premium-card-title">{crop.crop_name_en || "-"}</h4>
                        <div className="lang-item"><span className="lang-tag en">EN</span><span className="lang-value">{crop.crop_name_en || "-"}</span></div>
                        <div className="lang-item"><span className="lang-tag si">SI</span><span className="lang-value">{crop.crop_name_si || "-"}</span></div>
                        <div className="lang-item"><span className="lang-tag ta">TA</span><span className="lang-value">{crop.crop_name_ta || "-"}</span></div>
                      </>
                    ) : null}
                  </div>

                  {/* Disease Name */}
                  <div className="lang-group">
                    <h4 className="premium-card-title" style={{ color: '#dc2626' }}>{disease.disease_name_en || "-"}</h4>
                    <div className="lang-item"><span className="lang-tag en">EN</span><span className="lang-value">{disease.disease_name_en || "-"}</span></div>
                    <div className="lang-item"><span className="lang-tag si">SI</span><span className="lang-value">{disease.disease_name_si || "-"}</span></div>
                    <div className="lang-item"><span className="lang-tag ta">TA</span><span className="lang-value">{disease.disease_name_ta || "-"}</span></div>
                  </div>

                  {/* Severity */}
                  <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '4px' }}>
                    <span className={`recommendation-badge ${disease.severity?.toLowerCase() || 'medium'}`} style={{ padding: '6px 12px', borderRadius: '12px', fontWeight: '800', fontSize: '11px', height: 'fit-content' }}>
                      {disease.severity?.toUpperCase() || "MEDIUM"}
                    </span>
                  </div>

                  {/* Symptoms */}
                  <div className="guide-section">
                    <div className="guide-item"><span className="lang-tag en">EN</span><div className="guide-content">{disease.symptoms_en || "-"}</div></div>
                    <div className="guide-item"><span className="lang-tag si">SI</span><div className="guide-content">{disease.symptoms_si || "-"}</div></div>
                    <div className="guide-item"><span className="lang-tag ta">TA</span><div className="guide-content">{disease.symptoms_ta || "-"}</div></div>
                  </div>

                  {/* Treatment */}
                  <div className="guide-section">
                    <div className="guide-item"><span className="lang-tag en">EN</span><div className="guide-content">{disease.treatment_en || "-"}</div></div>
                    <div className="guide-item"><span className="lang-tag si">SI</span><div className="guide-content">{disease.treatment_si || "-"}</div></div>
                    <div className="guide-item"><span className="lang-tag ta">TA</span><div className="guide-content">{disease.treatment_ta || "-"}</div></div>
                  </div>

                  {/* Actions */}
                  <div className="action-group" style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                    <button className="btn-outline-action edit" onClick={() => openEditModal(crop, idx)} title="Edit"><FiEdit2 size={16} /></button>
                    <button className="btn-outline-action delete" onClick={() => deleteDisease(disease.id)} title="Delete"><FiTrash2 size={16} /></button>
                  </div>
                </div>
              ));
            })}
          </>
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