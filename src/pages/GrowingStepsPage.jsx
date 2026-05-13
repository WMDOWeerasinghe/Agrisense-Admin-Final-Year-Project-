import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { supabase } from "../lib/supabase";
import { FiEdit2, FiSearch, FiTrash2, FiX, FiChevronDown, FiChevronRight, FiImage, FiList, FiInfo, FiPlus } from "react-icons/fi";
import { PiLeafFill } from "react-icons/pi";

const initialStep = {
  id: null,
  title_en: "", desc_en: "",
  title_si: "", desc_si: "",
  title_ta: "", desc_ta: "",
};

const initialForm = {
  crop_id: "",
};

const GrowingStepsPage = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastUpdatedId, setLastUpdatedId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingCropId, setEditingCropId] = useState(null);
  const [originalStepIds, setOriginalStepIds] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState(initialForm);
  const [steps, setSteps] = useState([{ ...initialStep }]);
  const [openSection, setOpenSection] = useState("en");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const fetchSteps = async (silent = false) => {
    if (!silent) setLoading(true);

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
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchSteps();
  }, []);

  useEffect(() => {
    if (lastUpdatedId) {
      const timer = setTimeout(() => setLastUpdatedId(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastUpdatedId]);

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

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const resetForm = () => {
    setFormData(initialForm);
    setSteps([{ ...initialStep }]);
    setEditingCropId(null);
    setOriginalStepIds([]);
    setOpenSection("en");
  };

  const openAddModal = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditModal = (crop) => {
    setEditingCropId(crop.id);
    const cropSteps = crop.crop_growing_steps || [];
    setOriginalStepIds(cropSteps.map(s => s.id));

    setFormData({
      crop_id: crop.id,
    });
    
    setSteps(cropSteps.length > 0 ? cropSteps.map(s => ({ 
      id: s.id,
      title_en: s.step_title_en || "", desc_en: s.step_description_en || "",
      title_si: s.step_title_si || "", desc_si: s.step_description_si || "",
      title_ta: s.step_title_ta || "", desc_ta: s.step_description_ta || "",
    })) : [{ ...initialStep }]);
    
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
    setSubmitting(true);
    
    try {
      const currentStepIds = steps.map(s => s.id).filter(id => id !== null);
      const idsToDelete = originalStepIds.filter(id => !currentStepIds.includes(id));

      // 1. Delete removed steps
      if (idsToDelete.length > 0) {
        const { error: delError } = await supabase.from('crop_growing_steps').delete().in('id', idsToDelete);
        if (delError) throw delError;
      }

      // 2. Prepare Payload
      const validSteps = steps.filter(s => (s.title_en && s.title_en.trim()) || (s.title_si && s.title_si.trim()) || (s.title_ta && s.title_ta.trim()));
      
      if (validSteps.length === 0 && !editingCropId) {
        alert("Please fill in at least one step title.");
        setSubmitting(false);
        return;
      }

      // 3. Upsert Logic
      for (const s of validSteps) {
        const payload = {
          crop_id: editingCropId || formData.crop_id,
          step_title_en: s.title_en || null,
          step_description_en: s.desc_en || null,
          step_title_si: s.title_si || null,
          step_description_si: s.desc_si || null,
          step_title_ta: s.title_ta || null,
          step_description_ta: s.desc_ta || null,
        };

        if (s.id) {
          // Update
          const { error: updError } = await supabase.from('crop_growing_steps').update(payload).eq('id', s.id);
          if (updError) throw updError;
        } else {
          // Insert
          const { error: insError } = await supabase.from('crop_growing_steps').insert([payload]);
          if (insError) throw insError;
        }
      }

      closeModal();
      setLastUpdatedId(editingCropId || formData.crop_id); // Use crop ID for highlight
      fetchSteps(true);
    } catch (error) {
      alert(`Failed to save steps: ` + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteStep = async (id) => {
    if(!window.confirm("Are you sure you want to delete this growing step?")) return;
    const { error } = await supabase.from('crop_growing_steps').delete().eq('id', id);
    if(error) alert("Failed to delete step");
    else fetchSteps();
  };

  const deleteCropSteps = async (cropId) => {
    if(!window.confirm("Are you sure you want to delete ALL growing steps for this crop?")) return;
    const { error } = await supabase.from('crop_growing_steps').delete().eq('crop_id', cropId);
    if(error) alert("Failed to delete steps");
    else fetchSteps();
  };

  const renderLanguageSection = (langCode, langName, titleField, descField) => {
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {steps.map((step, idx) => (
                <div key={idx} style={{ paddingBottom: idx !== steps.length - 1 ? '24px' : '0', borderBottom: idx !== steps.length - 1 ? '1px dashed #e2e8f0' : 'none', position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '800', color: '#16a34a', textTransform: 'uppercase' }}>Step {idx + 1}</span>
                    {steps.length > 1 && langCode === "en" && (
                      <button type="button" onClick={() => removeStep(idx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '600' }}>
                         <FiTrash2 size={14} /> Remove Step
                      </button>
                    )}
                  </div>
                  
                  <div className="form-group" style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155' }}>Title</label>
                    <input 
                      type="text" 
                      value={step[titleField] || ""} 
                      onChange={(e) => updateStepField(idx, titleField, e.target.value)} 
                      placeholder="Step title"
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                  <div className="form-group">
                    <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155' }}>Description</label>
                    <textarea 
                      value={step[descField] || ""} 
                      onChange={(e) => updateStepField(idx, descField, e.target.value)} 
                      rows="3" 
                      placeholder="Step detailed description..."
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', resize: 'vertical' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const updateStepField = (idx, field, value) => {
    const newSteps = [...steps];
    newSteps[idx] = { ...newSteps[idx], [field]: value };
    setSteps(newSteps);
  };

  const addStepRow = () => {
    setSteps([...steps, { ...initialStep }]);
  };

  const removeStep = (idx) => {
    setSteps(steps.filter((_, i) => i !== idx));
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
        ) : (
          <>
          {filteredCrops.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((crop) => {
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
                        <tr key={step.id} className={lastUpdatedId === step.id ? 'highlight-updated' : ''}>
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
                            {idx === 0 && (
                             <div className="grouped-records-actions">
                               <button className="btn-outline-action edit" onClick={() => openEditModal(crop)} title="Edit All Steps"><FiEdit2 size={16} /></button>
                               <button className="btn-outline-action delete" onClick={() => deleteCropSteps(crop.id)} title="Delete All Steps"><FiTrash2 size={16} /></button>
                             </div>
                            )}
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
          })}
          
          <div className="pagination-footer" style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0 24px' }}>
             <div style={{ fontSize: '13px', color: '#64748b' }}>
               Showing {Math.min(filteredCrops.length, (currentPage - 1) * itemsPerPage + 1)} to {Math.min(currentPage * itemsPerPage, filteredCrops.length)} of {filteredCrops.length} crops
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
               {[...Array(Math.ceil(filteredCrops.length / itemsPerPage))].map((_, i) => (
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
                 disabled={currentPage === Math.ceil(filteredCrops.length / itemsPerPage)} 
                 onClick={() => setCurrentPage(prev => prev + 1)}
                 style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', cursor: currentPage === Math.ceil(filteredCrops.length / itemsPerPage) ? 'not-allowed' : 'pointer' }}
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
          <div className="modal-card large" style={{ maxWidth: '800px', margin: 'auto' }}>
            <div className="modal-header">
               <h3>{editingCropId ? "Manage Cultivation Steps" : "Add Growing Steps"}</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
              <div className="info-note" style={{ marginBottom: '24px', padding: '16px', background: '#e0f2fe', color: '#0369a1', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiInfo style={{ flexShrink: 0 }} />
                <strong>Note:</strong> Define the sequential steps for cultivation. Multi-language support ensures clarity for all farmers.
              </div>

              {!editingCropId && (
                <div className="form-group full-width" style={{ marginBottom: '24px' }}>
                  <label>Select Crop</label>
                  <select name="crop_id" value={formData.crop_id} onChange={handleChange} required style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    <option value="">-- Choose Crop --</option>
                    {crops.map(c => (
                      <option key={c.id} value={c.id}>{c.crop_name_en}</option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h4 style={{ margin: 0, fontSize: '16px', color: '#1e293b' }}>Cultivation Steps</h4>
                {!editingCropId && (
                  <button type="button" onClick={addStepRow} style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '600' }}>
                    <FiPlus /> Add Another Step
                  </button>
                )}
              </div>

              {renderLanguageSection("en", "Section 1: English (EN)", "title_en", "desc_en")}
              {renderLanguageSection("si", "Section 2: Sinhala (SI)", "title_si", "desc_si")}
              {renderLanguageSection("ta", "Section 3: Tamil (TA)", "title_ta", "desc_ta")}

              <div className="modal-footer full-width" style={{ marginTop: '24px' }}>
                <button type="button" className="secondary-btn" onClick={closeModal}>
                  Cancel
                </button>
                 <button type="submit" className="primary-btn" disabled={submitting}>
                   {submitting ? "Saving..." : editingCropId ? "Update All Steps" : "Save Steps"}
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
