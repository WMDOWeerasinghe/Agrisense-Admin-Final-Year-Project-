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
  FiChevronDown,
  FiChevronRight,
  FiList,
  FiShield
} from "react-icons/fi";
import { PiLeafFill } from "react-icons/pi";

const initialCropForm = {
  crop_name_en: "", description_en: "", planting_time_en: "", spacing_en: "", watering_en: "",
  crop_name_si: "", description_si: "", planting_time_si: "", spacing_si: "", watering_si: "",
  crop_name_ta: "", description_ta: "", planting_time_ta: "", spacing_ta: "", watering_ta: "",
  image_url: null,
};

const initialStep = { step_title: "", step_description: "" };
const initialDisease = { disease_name: "", severity: "Medium", symptoms: "", treatment: "" };

const CropsPage = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastUpdatedId, setLastUpdatedId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const [formData, setFormData] = useState(initialCropForm);
  
  // Steps by language
  const [stepsEn, setStepsEn] = useState([{ ...initialStep }]);
  const [stepsSi, setStepsSi] = useState([{ ...initialStep }]);
  const [stepsTa, setStepsTa] = useState([{ ...initialStep }]);

  // Diseases by language
  const [diseasesEn, setDiseasesEn] = useState([{ ...initialDisease }]);
  const [diseasesSi, setDiseasesSi] = useState([{ ...initialDisease }]);
  const [diseasesTa, setDiseasesTa] = useState([{ ...initialDisease }]);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Accordion state
  const [openSection, setOpenSection] = useState("en"); // "en", "si", "ta"

  const fetchCrops = async (silent = false) => {
    if (!silent) setLoading(true);
    const { data: cropRows, error: cropError } = await supabase
      .from("crops")
      .select("*")
      .order("created_at", { ascending: false });

    if (cropError) {
      console.error("Fetch crops error:", cropError);
      setLoading(false);
      return;
    }

    const cropIds = (cropRows || []).map((c) => c.id);
    let stepsRows = [];
    let diseaseRows = [];

    if (cropIds.length > 0) {
      const { data: fetchedSteps } = await supabase.from("crop_growing_steps").select("*").in("crop_id", cropIds);
      const { data: fetchedDiseases } = await supabase.from("crop_diseases").select("*").in("crop_id", cropIds);
      stepsRows = fetchedSteps || [];
      diseaseRows = fetchedDiseases || [];
    }

    const merged = (cropRows || []).map((crop) => ({
      ...crop,
      steps: stepsRows.filter((step) => step.crop_id === crop.id),
      diseases: diseaseRows.filter((disease) => disease.crop_id === crop.id),
    }));

    setCrops(merged);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  useEffect(() => {
    if (lastUpdatedId) {
      const timer = setTimeout(() => setLastUpdatedId(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastUpdatedId]);

  const filteredCrops = useMemo(() => {
    return crops.filter((item) => {
      const query = searchTerm.toLowerCase();
      return (
        item.crop_name_en?.toLowerCase().includes(query) ||
        item.crop_name_si?.toLowerCase().includes(query) ||
        item.crop_name_ta?.toLowerCase().includes(query) ||
        item.crop_name?.toLowerCase().includes(query) 
      );
    });
  }, [crops, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const resetForm = () => {
    setFormData(initialCropForm);
    setStepsEn([{ ...initialStep }]);
    setStepsSi([{ ...initialStep }]);
    setStepsTa([{ ...initialStep }]);
    setDiseasesEn([{ ...initialDisease }]);
    setDiseasesSi([{ ...initialDisease }]);
    setDiseasesTa([{ ...initialDisease }]);
    setEditingCrop(null);
    setImageFile(null);
    setImagePreview("");
    setOpenSection("en");
  };

  const openAddModal = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditModal = (crop) => {
    setEditingCrop(crop);
    setFormData({
      crop_name_en: crop.crop_name_en || crop.crop_name || "",
      description_en: crop.description_en || crop.description || "",
      planting_time_en: crop.planting_time_en || crop.planting_time || "",
      spacing_en: crop.spacing_en || crop.spacing || "",
      watering_en: crop.watering_en || crop.watering || "",

      crop_name_si: crop.crop_name_si || "",
      description_si: crop.description_si || "",
      planting_time_si: crop.planting_time_si || "",
      spacing_si: crop.spacing_si || "",
      watering_si: crop.watering_si || "",

      crop_name_ta: crop.crop_name_ta || "",
      description_ta: crop.description_ta || "",
      planting_time_ta: crop.planting_time_ta || "",
      spacing_ta: crop.spacing_ta || "",
      watering_ta: crop.watering_ta || "",

      image_url: crop.image_url || null,
    });

    const sEn = crop.steps?.map(s => ({ step_title: s.step_title_en, step_description: s.step_description_en })) || [];
    const sSi = crop.steps?.map(s => ({ step_title: s.step_title_si, step_description: s.step_description_si })) || [];
    const sTa = crop.steps?.map(s => ({ step_title: s.step_title_ta, step_description: s.step_description_ta })) || [];

    setStepsEn(sEn.length ? sEn : [{ ...initialStep }]);
    setStepsSi(sSi.length ? sSi : [{ ...initialStep }]);
    setStepsTa(sTa.length ? sTa : [{ ...initialStep }]);

    const dEn = crop.diseases?.map(d => ({ disease_name: d.disease_name_en, severity: d.severity, symptoms: d.symptoms_en, treatment: d.treatment_en })) || [];
    const dSi = crop.diseases?.map(d => ({ disease_name: d.disease_name_si, severity: d.severity, symptoms: d.symptoms_si, treatment: d.treatment_si })) || [];
    const dTa = crop.diseases?.map(d => ({ disease_name: d.disease_name_ta, severity: d.severity, symptoms: d.symptoms_ta, treatment: d.treatment_ta })) || [];

    setDiseasesEn(dEn.length ? dEn : [{ ...initialDisease }]);
    setDiseasesSi(dSi.length ? dSi : [{ ...initialDisease }]);
    setDiseasesTa(dTa.length ? dTa : [{ ...initialDisease }]);

    setImageFile(null);
    setImagePreview(crop.image_url || "");
    setShowForm(true);
  };

  const closeModal = () => {
    setShowForm(false);
    resetForm();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
    const filePath = `uploads/${fileName}`;

    const { error: uploadError } = await supabase.storage.from("crop-images").upload(filePath, imageFile, { cacheControl: "3600", upsert: false });
    if (uploadError) throw new Error(uploadError.message || "Crop image upload failed");
    
    const { data: publicUrlData } = supabase.storage.from("crop-images").getPublicUrl(filePath);
    return publicUrlData?.publicUrl || null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.crop_name_en.trim()) {
      alert("English crop name is required");
      return;
    }

    setSubmitting(true);
    try {
      let finalImageUrl = await uploadImage();

      const cropPayload = {
        crop_name_en: formData.crop_name_en.trim(), crop_name_si: formData.crop_name_si.trim(), crop_name_ta: formData.crop_name_ta.trim(),
        description_en: formData.description_en.trim(), description_si: formData.description_si.trim(), description_ta: formData.description_ta.trim(),
        planting_time_en: formData.planting_time_en, planting_time_si: formData.planting_time_si, planting_time_ta: formData.planting_time_ta,
        spacing_en: formData.spacing_en, spacing_si: formData.spacing_si, spacing_ta: formData.spacing_ta,
        watering_en: formData.watering_en, watering_si: formData.watering_si, watering_ta: formData.watering_ta,
        image_url: finalImageUrl
      };

      let cropId;

      if (editingCrop) {
        cropId = editingCrop.id;
        const { error } = await supabase.from("crops").update(cropPayload).eq("id", cropId);
        if (error) throw new Error(error.message);
        
        await supabase.from("crop_growing_steps").delete().eq("crop_id", cropId);
        await supabase.from("crop_diseases").delete().eq("crop_id", cropId);
      } else {
        const { data, error } = await supabase.from("crops").insert([cropPayload]).select().single();
        if (error || !data) throw new Error(error?.message || "Failed to create crop");
        cropId = data.id;
      }

      // Prepare steps and diseases by combining languages into single rows
      const maxSteps = Math.max(stepsEn.length, stepsSi.length, stepsTa.length);
      const stepsPayload = [];
      for(let i=0; i<maxSteps; i++) {
        const en = stepsEn[i] || {};
        const si = stepsSi[i] || {};
        const ta = stepsTa[i] || {};
        if (en.step_title?.trim() || si.step_title?.trim() || ta.step_title?.trim()) {
           stepsPayload.push({
             crop_id: cropId,
             step_title_en: en.step_title || null,
             step_description_en: en.step_description || null,
             step_title_si: si.step_title || null,
             step_description_si: si.step_description || null,
             step_title_ta: ta.step_title || null,
             step_description_ta: ta.step_description || null,
           });
        }
      }

      if (stepsPayload.length > 0) {
        const { error: stepsError } = await supabase.from("crop_growing_steps").insert(stepsPayload);
        if (stepsError) throw new Error(`Steps Error: ${stepsError.message}`);
      }

      const maxDis = Math.max(diseasesEn.length, diseasesSi.length, diseasesTa.length);
      const diseasesPayload = [];
      for(let i=0; i<maxDis; i++) {
        const en = diseasesEn[i] || {};
        const si = diseasesSi[i] || {};
        const ta = diseasesTa[i] || {};
        if (en.disease_name?.trim() || si.disease_name?.trim() || ta.disease_name?.trim()) {
           diseasesPayload.push({
             crop_id: cropId,
             severity: en.severity || si.severity || ta.severity || "Medium",
             disease_name_en: en.disease_name || null,
             symptoms_en: en.symptoms || null,
             treatment_en: en.treatment || null,
             disease_name_si: si.disease_name || null,
             symptoms_si: si.symptoms || null,
             treatment_si: si.treatment || null,
             disease_name_ta: ta.disease_name || null,
             symptoms_ta: ta.symptoms || null,
             treatment_ta: ta.treatment || null,
           });
        }
      }

      if (diseasesPayload.length > 0) {
        const { error: disError } = await supabase.from("crop_diseases").insert(diseasesPayload);
        if (disError) throw new Error(`Diseases Error: ${disError.message}`);
      }

      closeModal();
      setLastUpdatedId(cropId);
      fetchCrops(true);
    } catch (err) {
      console.error(err);
      alert(err.message || "Something went wrong while saving crop");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCrop = async (id) => {
    if (!window.confirm("Are you sure you want to delete this crop and all related data?")) return;
    const { error } = await supabase.from("crops").delete().eq("id", id);
    if (error) alert("Failed to delete crop");
    else fetchCrops();
  };

  // Render Language Section Helper
  const renderLanguageSection = (langCode, langName, steps, setSteps, diseases, setDiseases) => {
    const suffix = `_${langCode}`;
    const isOpen = openSection === langCode;

    const handleStepChange = (idx, field, val) => {
      const arr = [...steps];
      arr[idx][field] = val;
      setSteps(arr);
    };

    const handleDiseaseChange = (idx, field, val) => {
      const arr = [...diseases];
      arr[idx][field] = val;
      setDiseases(arr);
    };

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
            {/* Basic Info */}
            <div className="news-form-grid" style={{ marginBottom: '24px' }}>
              <div className="form-group full-width">
                <label>Crop Name</label>
                <input name={`crop_name${suffix}`} value={formData[`crop_name${suffix}`]} onChange={handleChange} placeholder={`Crop name in ${langName}`} />
              </div>
              <div className="form-group full-width">
                <label>Description</label>
                <textarea name={`description${suffix}`} value={formData[`description${suffix}`]} onChange={handleChange} placeholder={`Description in ${langName}`} rows="3" />
              </div>
            </div>

            {/* Cultivation Guide */}
            <h5 style={{ fontSize: '15px', color: '#111827', marginBottom: '16px', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>Cultivation Guide</h5>
            <div className="news-form-grid" style={{ marginBottom: '24px' }}>
              <div className="form-group">
                <label>Planting</label>
                <input name={`planting_time${suffix}`} value={formData[`planting_time${suffix}`]} onChange={handleChange} placeholder="e.g. May-June" />
              </div>
              <div className="form-group">
                <label>Spacing</label>
                <input name={`spacing${suffix}`} value={formData[`spacing${suffix}`]} onChange={handleChange} placeholder="e.g. 30x30 cm" />
              </div>
              <div className="form-group full-width">
                <label>Watering</label>
                <input name={`watering${suffix}`} value={formData[`watering${suffix}`]} onChange={handleChange} placeholder="e.g. Daily" />
              </div>
            </div>

            {/* Growing Steps */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
              <h5 style={{ fontSize: '15px', color: '#111827', margin: 0 }}>Growing Steps</h5>
              <button type="button" onClick={() => setSteps([...steps, { ...initialStep }])} style={{ background: '#e9f7ef', color: '#16a34a', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600' }}>
                <FiPlus /> Add Step
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
              {steps.map((step, idx) => (
                <div key={idx} style={{ background: '#f9fafb', padding: '16px', borderRadius: '12px', border: '1px solid #e5e7eb', position: 'relative' }}>
                  <button type="button" onClick={() => setSteps(steps.filter((_, i) => i !== idx))} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }}>
                    <FiTrash2 />
                  </button>
                  <div className="form-group" style={{ marginBottom: '12px', width: 'calc(100% - 30px)' }}>
                    <label>Step {idx + 1} Title</label>
                    <input value={step.step_title || ""} onChange={(e) => handleStepChange(idx, "step_title", e.target.value)} placeholder="Title" />
                  </div>
                  <div className="form-group">
                    <label>Step Description</label>
                    <textarea value={step.step_description || ""} onChange={(e) => handleStepChange(idx, "step_description", e.target.value)} placeholder="Description" rows="2" />
                  </div>
                </div>
              ))}
            </div>

            {/* Diseases */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
              <h5 style={{ fontSize: '15px', color: '#111827', margin: 0 }}>Diseases</h5>
              <button type="button" onClick={() => setDiseases([...diseases, { ...initialDisease }])} style={{ background: '#e9f7ef', color: '#16a34a', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600' }}>
                <FiPlus /> Add Disease
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {diseases.map((dis, idx) => (
                <div key={idx} style={{ background: '#f9fafb', padding: '16px', borderRadius: '12px', border: '1px solid #e5e7eb', position: 'relative' }}>
                  <button type="button" onClick={() => setDiseases(diseases.filter((_, i) => i !== idx))} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }}>
                    <FiTrash2 />
                  </button>
                  <div className="news-form-grid" style={{ padding: 0 }}>
                    <div className="form-group" style={{ width: 'calc(100% - 30px)' }}>
                      <label>Disease Name</label>
                      <input value={dis.disease_name || ""} onChange={(e) => handleDiseaseChange(idx, "disease_name", e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Severity</label>
                      <select value={dis.severity || "Medium"} onChange={(e) => handleDiseaseChange(idx, "severity", e.target.value)}>
                        <option>High</option>
                        <option>Medium</option>
                        <option>Low</option>
                      </select>
                    </div>
                    <div className="form-group full-width">
                      <label>Symptoms</label>
                      <textarea value={dis.symptoms || ""} onChange={(e) => handleDiseaseChange(idx, "symptoms", e.target.value)} rows="2" />
                    </div>
                    <div className="form-group full-width">
                      <label>Treatment</label>
                      <textarea value={dis.treatment || ""} onChange={(e) => handleDiseaseChange(idx, "treatment", e.target.value)} rows="2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}
      </div>
    );
  };

  return (
    <Layout title="Crop Management" subtitle="Create and manage crop guides, growing steps and diseases.">
      <div className="page-toolbar">
        <div className="page-toolbar-left">
          <div className="filter-search-box">
            <FiSearch />
            <input type="text" placeholder="Search crops..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </div>
        <button className="add-btn" onClick={openAddModal}>
          + Add Crop
        </button>
      </div>

      <div className="premium-card-list">
        <div className="card-header-row" style={{ margin: 0, padding: '0 24px' }}>
          <h3>All Crop Guides</h3>
          <span className="record-count">{filteredCrops.length} records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading crop data...</div>
        ) : filteredCrops.length === 0 ? (
          <div className="empty-state">No crop guides found.</div>
        ) : (
          <>
            {/* Table Header Labels */}
            <div className="premium-card" style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: '0 24px', marginBottom: '-10px', gridTemplateColumns: '160px 1fr 1.2fr 1.5fr 1.5fr 120px' }}>
              <div className="header-label" style={{ justifyContent: 'center' }}>Image</div>
              <div className="header-label">Crop Information</div>
              <div className="header-label">Description</div>
              <div className="header-label">Cultivation Guide</div>
              <div className="header-label">Growing Steps</div>
              <div className="header-label" style={{ justifyContent: 'center' }}>Actions</div>
            </div>

            {filteredCrops.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item) => (
              <div 
                key={item.id} 
                className={`premium-card ${lastUpdatedId === item.id ? 'highlight-updated' : ''}`} 
                style={{ gridTemplateColumns: '160px 1fr 1.2fr 1.5fr 1.5fr 120px' }}
              >
                {/* Image */}
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.crop_name_en} className="premium-card-image" />
                  ) : (
                    <div className="premium-card-placeholder">
                      <FiImage size={32} />
                    </div>
                  )}
                </div>

                {/* Crop Name */}
                <div className="lang-group">
                  <h4 className="premium-card-title">{item.crop_name_en || item.crop_name || "-"}</h4>
                  <div className="lang-item">
                    <span className="lang-tag en">EN</span>
                    <span className="lang-value">{item.crop_name_en || "-"}</span>
                  </div>
                  <div className="lang-item">
                    <span className="lang-tag si">SI</span>
                    <span className="lang-value">{item.crop_name_si || "-"}</span>
                  </div>
                  <div className="lang-item">
                    <span className="lang-tag ta">TA</span>
                    <span className="lang-value">{item.crop_name_ta || "-"}</span>
                  </div>
                </div>

                {/* Description */}
                <div className="lang-group">
                  <div className="lang-item">
                    <span className="lang-tag en">EN</span>
                    <span className="lang-value" style={{ fontSize: '13px', lineHeight: '1.4', display: '-webkit-box', WebkitLineClamp: '3', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {item.description_en || item.description || "-"}
                    </span>
                  </div>
                  <div className="lang-item">
                    <span className="lang-tag si">SI</span>
                    <span className="lang-value" style={{ fontSize: '13px', lineHeight: '1.4', display: '-webkit-box', WebkitLineClamp: '3', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {item.description_si || "-"}
                    </span>
                  </div>
                  <div className="lang-item">
                    <span className="lang-tag ta">TA</span>
                    <span className="lang-value" style={{ fontSize: '13px', lineHeight: '1.4', display: '-webkit-box', WebkitLineClamp: '3', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {item.description_ta || "-"}
                    </span>
                  </div>
                </div>

                {/* Cultivation Guide */}
                <div className="guide-section">
                   <div className="guide-item">
                      <span className="lang-tag en">EN</span>
                      <div className="guide-content">
                        <div><strong>P:</strong> {item.planting_time_en || item.planting_time || "-"}</div>
                        <div><strong>S:</strong> {item.spacing_en || item.spacing || "-"}</div>
                        <div><strong>W:</strong> {item.watering_en || item.watering || "-"}</div>
                      </div>
                   </div>
                   <div className="guide-item">
                      <span className="lang-tag si">SI</span>
                      <div className="guide-content">
                        <div><strong>P:</strong> {item.planting_time_si || "-"}</div>
                        <div><strong>S:</strong> {item.spacing_si || "-"}</div>
                        <div><strong>W:</strong> {item.watering_si || "-"}</div>
                      </div>
                   </div>
                   <div className="guide-item">
                      <span className="lang-tag ta">TA</span>
                      <div className="guide-content">
                        <div><strong>P:</strong> {item.planting_time_ta || "-"}</div>
                        <div><strong>S:</strong> {item.spacing_ta || "-"}</div>
                        <div><strong>W:</strong> {item.watering_ta || "-"}</div>
                      </div>
                   </div>
                </div>

                {/* Growing Steps */}
                <div className="steps-preview-column" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {item.steps && item.steps.length > 0 ? (
                    <div className="steps-list" style={{ fontSize: '12px', color: '#475569' }}>
                      {item.steps.slice(0, 3).map((step, idx) => (
                        <div key={step.id} style={{ marginBottom: '4px', display: 'flex', gap: '6px' }}>
                          <span style={{ color: '#16a34a', fontWeight: '800' }}>{idx + 1}.</span>
                          <span style={{ fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{step.step_title_en}</span>
                        </div>
                      ))}
                      {item.steps.length > 3 && <div style={{ fontSize: '11px', color: '#94a3b8', fontStyle: 'italic', marginLeft: '16px' }}>+ {item.steps.length - 3} more steps</div>}
                    </div>
                  ) : (
                    <span style={{ color: '#94a3b8', fontSize: '12px', fontStyle: 'italic' }}>No steps added</span>
                  )}
                </div>

                {/* Actions */}
                <div className="action-group" style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <button className="btn-outline-action edit" onClick={() => openEditModal(item)} title="Edit">
                    <FiEdit2 size={16} />
                  </button>
                  <button className="btn-outline-action delete" onClick={() => deleteCrop(item.id)} title="Delete">
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            ))}

            <div className="pagination-footer" style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 24px 24px' }}>
               <div style={{ fontSize: '13px', color: '#64748b' }}>
                 Showing {Math.min(filteredCrops.length, (currentPage - 1) * itemsPerPage + 1)} to {Math.min(currentPage * itemsPerPage, filteredCrops.length)} of {filteredCrops.length} records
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
          <div className="modal-card" style={{ maxWidth: '800px', margin: 'auto' }}>
            <div className="modal-header">
              <h3>{editingCrop ? "Edit Crop Guide" : "Add Crop Guide"}</h3>
              <button className="modal-close-btn" onClick={closeModal}><FiX /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
              
              {/* Image Upload - Global across languages */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ fontSize: '16px', color: '#111827', marginBottom: '12px' }}>Crop Image</h4>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <label className="upload-box" style={{ background: '#f9fafb', border: '1px dashed #d1d5db', cursor: 'pointer', padding: '16px 24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <FiUpload size={24} color="#6b7280" />
                    <span style={{ fontSize: '14px', color: '#4b5563', fontWeight: '500' }}>Upload Photo</span>
                    <input type="file" accept="image/*" onChange={handleImageSelect} hidden />
                  </label>
                  {imagePreview && (
                    <img src={imagePreview} alt="Preview" style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '12px', border: '1px solid #e5e7eb' }} />
                  )}
                </div>
              </div>

              {/* Language Sections */}
              {renderLanguageSection("en", "Section 1: English (EN)", stepsEn, setStepsEn, diseasesEn, setDiseasesEn)}
              {renderLanguageSection("si", "Section 2: Sinhala (SI)", stepsSi, setStepsSi, diseasesSi, setDiseasesSi)}
              {renderLanguageSection("ta", "Section 3: Tamil (TA)", stepsTa, setStepsTa, diseasesTa, setDiseasesTa)}

              <div className="modal-footer" style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #e5e7eb' }}>
                <button type="button" className="secondary-btn" onClick={closeModal}>Cancel</button>
                <button type="submit" className="primary-btn" disabled={submitting}>
                  {submitting ? "Saving..." : editingCrop ? "Update Crop" : "Save Crop"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default CropsPage;