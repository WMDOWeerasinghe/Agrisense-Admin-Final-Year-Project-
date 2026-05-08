import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { FiEdit2, FiSearch, FiTrash2, FiX, FiChevronDown, FiChevronRight, FiImage, FiList } from "react-icons/fi";
import { PiLeafFill } from "react-icons/pi";

const initialForm = {
  crop_id: "",
  step_title_en: "", step_description_en: "",
  step_title_si: "", step_description_si: "",
  step_title_ta: "", step_description_ta: "",
};

const GrowingStepsPage = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingCropId, setEditingCropId] = useState(null);
  const [editingStepIndex, setEditingStepIndex] = useState(null);
  const [editingStepId, setEditingStepId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState(initialForm);
  const [openSection, setOpenSection] = useState("en");

  const fetchSteps = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("crops")
      .select(`
        id,
        crop_name_en,
        crop_name_si,
        crop_name_ta,
        image_url,
        crop_growing_steps (
          id,
          step_title_en, step_title_si, step_title_ta,
          step_description_en, step_description_si, step_description_ta
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch steps error:", error);
      alert(`Failed to load growing steps`);
    } else {
      // Sort the steps by id (which implies chronological insertion order)
      const sortedData = (data || []).map(crop => ({
        ...crop,
        crop_growing_steps: (crop.crop_growing_steps || []).sort((a, b) => a.id - b.id)
      }));
      setCrops(sortedData);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchSteps();
  }, []);

  const filteredCrops = useMemo(() => {
    return crops.filter((crop) => {
      const cName = (crop.crop_name_en || "").toLowerCase();
      const matchesSearch =
        cName.includes(searchTerm.toLowerCase()) ||
        crop.crop_growing_steps?.some((s) =>
          s.step_title_en?.toLowerCase().includes(searchTerm.toLowerCase())
        );

      return matchesSearch;
    });
  }, [crops, searchTerm]);

  const resetForm = () => {
    setFormData(initialForm);
    setEditingCropId(null);
    setEditingStepIndex(null);
    setEditingStepId(null);
    setOpenSection("en");
  };

  const openAddModal = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditModal = (crop, stepIndex) => {
    setEditingCropId(crop.id);
    setEditingStepIndex(stepIndex);

    const s = crop.crop_growing_steps[stepIndex] || {};
    setEditingStepId(s.id);

    setFormData({
      step_title_en: s.step_title_en || "",
      step_description_en: s.step_description_en || "",
      step_title_si: s.step_title_si || "",
      step_description_si: s.step_description_si || "",
      step_title_ta: s.step_title_ta || "",
      step_description_ta: s.step_description_ta || "",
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
    if (!editingStepId && !formData.crop_id) {
       alert("Please select a crop.");
       return;
    }
    
    setSubmitting(true);
    const payload = {
      step_title_en: formData.step_title_en,
      step_title_si: formData.step_title_si,
      step_title_ta: formData.step_title_ta,
      step_description_en: formData.step_description_en,
      step_description_si: formData.step_description_si,
      step_description_ta: formData.step_description_ta,
    };
    
    let error;
    if (editingStepId) {
      const res = await supabase.from('crop_growing_steps').update(payload).eq('id', editingStepId);
      error = res.error;
    } else {
      payload.crop_id = formData.crop_id;
      const res = await supabase.from('crop_growing_steps').insert([payload]);
      error = res.error;
    }

    setSubmitting(false);
    
    if(error) {
       alert(`Failed to ${editingStepId ? 'update' : 'add'} step: ` + error.message);
    } else {
       closeModal();
       fetchSteps();
    }
  };

  const deleteStep = async (id) => {
    if(!window.confirm("Are you sure you want to delete this growing step?")) return;
    const { error } = await supabase.from('crop_growing_steps').delete().eq('id', id);
    if(error) alert("Failed to delete step");
    else fetchSteps();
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
          <h4 style={{ margin: 0, color: isOpen ? '#16a34a' : '#374151', fontSize: '16px', fontWeight: '600' }}>{langName}</h4>
          {isOpen ? <FiChevronDown size={20} color="#16a34a" /> : <FiChevronRight size={20} color="#6b7280" />}
        </div>
        
        {isOpen && (
          <div style={{ padding: '24px', background: '#fff' }}>
            <div className="news-form-grid disease-form">
              <div className="form-group full-width">
                <label>Step Title</label>
                <input type="text" name={`step_title${suffix}`} value={formData[`step_title${suffix}`]} onChange={handleChange} />
              </div>

              <div className="form-group full-width">
                <label>Step Description</label>
                <textarea name={`step_description${suffix}`} value={formData[`step_description${suffix}`]} onChange={handleChange} rows="4" />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Layout
      title="Growing Steps Management"
      subtitle="View and edit growing steps records linked from crops. Addition of new steps is done via Crop Management."
    >
      <div className="page-toolbar">
        <div className="page-toolbar-left">
          <div className="filter-search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search step or crop..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <button className="add-btn" onClick={openAddModal}>
          + Add Growing Step
        </button>
      </div>

      <div className="premium-card-list">
        <div className="card-header-row" style={{ margin: '0 0 24px 0', padding: '0' }}>
          <h3>Crop-wise Growing Steps</h3>
          <span className="record-count">{filteredCrops.length} crops found</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading steps data...</div>
        ) : filteredCrops.length === 0 ? (
          <div className="empty-state">No growing step records found.</div>
        ) : (
          filteredCrops.map((crop) => {
            const steps = crop.crop_growing_steps || [];
            
            return (
              <div key={crop.id} className="grouped-records-container">
                {/* Crop Header */}
                <div className="grouped-records-header">
                  {crop.image_url ? (
                    <img src={crop.image_url} alt={crop.crop_name_en} className="grouped-records-crop-img" />
                  ) : (
                    <div className="grouped-records-crop-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', color: '#94a3b8' }}>
                      <FiImage size={32} />
                    </div>
                  )}
                  <div className="grouped-records-crop-info">
                    <h4>{crop.crop_name_en}</h4>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <div className="lang-item"><span className="lang-tag si">SI</span><span className="lang-value">{crop.crop_name_si || "-"}</span></div>
                      <div className="lang-item"><span className="lang-tag ta">TA</span><span className="lang-value">{crop.crop_name_ta || "-"}</span></div>
                    </div>
                  </div>
                  <div style={{ marginLeft: 'auto' }}>
                    <span className="record-count" style={{ background: '#e2e8f0', padding: '6px 12px', borderRadius: '12px', fontWeight: '700', color: '#475569' }}>
                      {steps.length} Steps
                    </span>
                  </div>
                </div>

                {/* Steps Table */}
                {steps.length > 0 ? (
                  <table className="grouped-records-table">
                    <thead>
                      <tr>
                        <th style={{ width: '100px' }}>Step</th>
                        <th style={{ width: '25%' }}>Title</th>
                        <th>Description</th>
                        <th style={{ width: '120px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {steps.map((step, idx) => (
                        <tr key={step.id}>
                          <td>
                            <span className="step-num-badge">STEP {idx + 1}</span>
                          </td>
                          <td>
                            <div className="lang-group">
                              <strong style={{ color: '#16a34a', display: 'block', marginBottom: '4px' }}>{step.step_title_en}</strong>
                              <div className="lang-item"><span className="lang-tag si">SI</span><span className="lang-value">{step.step_title_si || "-"}</span></div>
                              <div className="lang-item"><span className="lang-tag ta">TA</span><span className="lang-value">{step.step_title_ta || "-"}</span></div>
                            </div>
                          </td>
                          <td>
                            <div className="guide-section" style={{ border: 'none', padding: 0 }}>
                              <div className="guide-item"><span className="lang-tag en">EN</span><div className="guide-content" style={{ fontSize: '13px' }}>{step.step_description_en}</div></div>
                              <div className="guide-item"><span className="lang-tag si">SI</span><div className="guide-content" style={{ fontSize: '13px' }}>{step.step_description_si}</div></div>
                              <div className="guide-item"><span className="lang-tag ta">TA</span><div className="guide-content" style={{ fontSize: '13px' }}>{step.step_description_ta}</div></div>
                            </div>
                          </td>
                          <td>
                            <div className="grouped-records-actions">
                              <button className="btn-outline-action edit" onClick={() => openEditModal(crop, idx)} title="Edit"><FiEdit2 size={16} /></button>
                              <button className="btn-outline-action delete" onClick={() => deleteStep(step.id)} title="Delete"><FiTrash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8', fontStyle: 'italic' }}>
                    No growing steps added for this crop yet.
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" style={{ overflowY: 'auto', padding: '40px 24px' }}>
          <div className="modal-card large" style={{ maxWidth: '800px', margin: 'auto' }}>
            <div className="modal-header">
              <h3>Edit Growing Step</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
              <div className="info-note" style={{ marginBottom: '24px', padding: '16px', background: '#e0f2fe', color: '#0369a1', borderRadius: '8px' }}>
                <strong>Note:</strong> You can {editingStepId ? "edit" : "add"} step details directly here.
              </div>

              {!editingStepId && (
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
                  {submitting ? "Updating..." : "Update Step"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default GrowingStepsPage;
