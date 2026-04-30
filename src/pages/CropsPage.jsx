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

const initialCropForm = {
  crop_name: "",
  description: "",
  planting_time: "",
  spacing: "",
  watering: "",
  image_url: null,
};

const initialStep = {
  step_icon: "",
  step_title: "",
  step_description: "",
};

const initialDisease = {
  disease_name: "",
  severity: "Medium",
  symptoms: "",
  treatment: "",
};

const CropsPage = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState(initialCropForm);
  const [steps, setSteps] = useState([{ ...initialStep }]);
  const [diseases, setDiseases] = useState([{ ...initialDisease }]);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const fetchCrops = async () => {
    setLoading(true);

    const { data: cropRows, error: cropError } = await supabase
      .from("crops")
      .select("*")
      .order("created_at", { ascending: false });

    if (cropError) {
      console.error("Fetch crops error:", cropError);
      alert("Failed to load crops");
      setLoading(false);
      return;
    }

    const cropIds = (cropRows || []).map((crop) => crop.id);

    let stepsRows = [];
    let diseaseRows = [];

    if (cropIds.length > 0) {
      const { data: fetchedSteps } = await supabase
        .from("crop_growing_steps")
        .select("*")
        .in("crop_id", cropIds)
        .order("id", { ascending: true });

      const { data: fetchedDiseases } = await supabase
        .from("crop_diseases")
        .select("*")
        .in("crop_id", cropIds)
        .order("id", { ascending: true });

      stepsRows = fetchedSteps || [];
      diseaseRows = fetchedDiseases || [];
    }

    const merged = (cropRows || []).map((crop) => ({
      ...crop,
      steps: stepsRows.filter((step) => step.crop_id === crop.id),
      diseases: diseaseRows.filter((disease) => disease.crop_id === crop.id),
    }));

    setCrops(merged);
    setLoading(false);
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  const filteredCrops = useMemo(() => {
    return crops.filter((item) => {
      return (
        item.crop_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.planting_time?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [crops, searchTerm]);

  const resetForm = () => {
    setFormData(initialCropForm);
    setSteps([{ ...initialStep }]);
    setDiseases([{ ...initialDisease }]);
    setEditingCrop(null);
    setImageFile(null);
    setImagePreview("");
  };

  const openAddModal = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditModal = (crop) => {
    setEditingCrop(crop);

    setFormData({
      crop_name: crop.crop_name || "",
      description: crop.description || "",
      planting_time: crop.planting_time || "",
      spacing: crop.spacing || "",
      watering: crop.watering || "",
      image_url: crop.image_url || null,
    });

    setSteps(
      crop.steps && crop.steps.length > 0
        ? crop.steps.map((step) => ({
            step_icon: "",
            step_title: step.step_title || "",
            step_description: step.step_description || "",
          }))
        : [{ ...initialStep }]
    );

    setDiseases(
      crop.diseases && crop.diseases.length > 0
        ? crop.diseases.map((disease) => ({
            disease_name: disease.disease_name || "",
            severity: disease.severity || "Medium",
            symptoms: disease.symptoms || "",
            treatment: disease.treatment || "",
          }))
        : [{ ...initialDisease }]
    );

    setImageFile(null);
    setImagePreview(crop.image_url || "");
    setShowForm(true);
  };

  const closeModal = () => {
    setShowForm(false);
    resetForm();
  };

  const handleCropChange = (e) => {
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
    if (!imageFile) return formData.image_url || null;

    const fileExt = imageFile.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("crop-images")
      .upload(filePath, imageFile, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Crop image upload error:", uploadError);
      throw new Error(uploadError.message || "Crop image upload failed");
    }

    const { data: publicUrlData } = supabase.storage
      .from("crop-images")
      .getPublicUrl(filePath);

    const publicUrl = publicUrlData?.publicUrl || null;

    if (!publicUrl) {
      throw new Error("Could not generate crop image URL");
    }

    return publicUrl;
  };

  const handleStepChange = (index, field, value) => {
    const updated = [...steps];
    updated[index][field] = value;
    setSteps(updated);
  };

  const addStep = () => {
    setSteps([...steps, { ...initialStep }]);
  };

  const removeStep = (index) => {
    const updated = steps.filter((_, i) => i !== index);
    setSteps(updated.length ? updated : [{ ...initialStep }]);
  };

  const handleDiseaseChange = (index, field, value) => {
    const updated = [...diseases];
    updated[index][field] = value;
    setDiseases(updated);
  };

  const addDisease = () => {
    setDiseases([...diseases, { ...initialDisease }]);
  };

  const removeDisease = (index) => {
    const updated = diseases.filter((_, i) => i !== index);
    setDiseases(updated.length ? updated : [{ ...initialDisease }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.crop_name.trim()) {
      alert("Crop name is required");
      return;
    }

    setSubmitting(true);

    try {
      let finalImageUrl = formData.image_url || null;

      if (imageFile) {
        finalImageUrl = await uploadImage();
      }

      if (editingCrop) {
        const { error: cropUpdateError } = await supabase
          .from("crops")
          .update({
            crop_name: formData.crop_name.trim(),
            description: formData.description.trim(),
            planting_time: formData.planting_time.trim(),
            spacing: formData.spacing.trim(),
            watering: formData.watering.trim(),
            image_url: finalImageUrl,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingCrop.id);

        if (cropUpdateError) {
          console.error("Update crop error:", cropUpdateError);
          throw new Error(cropUpdateError.message || "Failed to update crop");
        }

        await supabase.from("crop_growing_steps").delete().eq("crop_id", editingCrop.id);
        await supabase.from("crop_diseases").delete().eq("crop_id", editingCrop.id);

        const validSteps = steps.filter(
          (step) => step.step_title.trim() && step.step_description.trim()
        );

        if (validSteps.length > 0) {
          const { error: stepError } = await supabase.from("crop_growing_steps").insert(
            validSteps.map((step) => ({
              crop_id: editingCrop.id,
              step_title: step.step_title.trim(),
              step_description: step.step_description.trim(),
              step_icon: "",
            }))
          );

          if (stepError) {
            console.error("Insert steps error:", stepError);
            throw new Error(stepError.message || "Failed to save growing steps");
          }
        }

        const validDiseases = diseases.filter(
          (disease) => disease.disease_name.trim()
        );

        if (validDiseases.length > 0) {
          const { error: diseaseError } = await supabase.from("crop_diseases").insert(
            validDiseases.map((disease) => ({
              crop_id: editingCrop.id,
              disease_name: disease.disease_name.trim(),
              severity: disease.severity,
              symptoms: disease.symptoms.trim(),
              treatment: disease.treatment.trim(),
            }))
          );

          if (diseaseError) {
            console.error("Insert crop diseases error:", diseaseError);
            throw new Error(diseaseError.message || "Failed to save diseases");
          }
        }
      } else {
        const { data: createdCrop, error: cropInsertError } = await supabase
          .from("crops")
          .insert([
            {
              crop_name: formData.crop_name.trim(),
              description: formData.description.trim(),
              planting_time: formData.planting_time.trim(),
              spacing: formData.spacing.trim(),
              watering: formData.watering.trim(),
              image_url: finalImageUrl,
            },
          ])
          .select()
          .single();

        if (cropInsertError || !createdCrop) {
          console.error("Insert crop error:", cropInsertError);
          throw new Error(cropInsertError?.message || "Failed to add crop");
        }

        const validSteps = steps.filter(
          (step) => step.step_title.trim() && step.step_description.trim()
        );

        if (validSteps.length > 0) {
          const { error: stepError } = await supabase.from("crop_growing_steps").insert(
            validSteps.map((step) => ({
              crop_id: createdCrop.id,
              step_title: step.step_title.trim(),
              step_description: step.step_description.trim(),
              step_icon: "",
            }))
          );

          if (stepError) {
            console.error("Insert steps error:", stepError);
            throw new Error(stepError.message || "Failed to save growing steps");
          }
        }

        const validDiseases = diseases.filter(
          (disease) => disease.disease_name.trim()
        );

        if (validDiseases.length > 0) {
          const { error: diseaseError } = await supabase.from("crop_diseases").insert(
            validDiseases.map((disease) => ({
              crop_id: createdCrop.id,
              disease_name: disease.disease_name.trim(),
              severity: disease.severity,
              symptoms: disease.symptoms.trim(),
              treatment: disease.treatment.trim(),
            }))
          );

          if (diseaseError) {
            console.error("Insert crop diseases error:", diseaseError);
            throw new Error(diseaseError.message || "Failed to save diseases");
          }
        }
      }

      closeModal();
      fetchCrops();
    } catch (err) {
      console.error(err);
      alert(err.message || "Something went wrong while saving crop");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCrop = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this crop and all related data?"
    );
    if (!confirmed) return;

    const { error } = await supabase.from("crops").delete().eq("id", id);

    if (error) {
      console.error("Delete crop error:", error);
      alert("Failed to delete crop");
    } else {
      fetchCrops();
    }
  };

  return (
    <Layout
      title="Crop Management"
      subtitle="Create and manage crop guides, growing steps and diseases."
    >
      <div className="page-toolbar">
        <div className="page-toolbar-left">
          <div className="filter-search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search crops..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <button className="primary-btn" onClick={openAddModal}>
          Add Crop
        </button>
      </div>

      <div className="table-card">
        <div className="card-header-row">
          <h3>All Crop Guides</h3>
          <span className="record-count">{filteredCrops.length} records</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading crop data...</div>
        ) : filteredCrops.length === 0 ? (
          <div className="empty-state">No crop guides found.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Crop Name</th>
                  <th>Cultivation Guide</th>
                  <th>Growing Steps</th>
                  <th>Diseases</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCrops.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.crop_name}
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
                        <strong>{item.crop_name}</strong>
                        <p>{item.description || "No description"}</p>
                      </div>
                    </td>

                    <td>
                      <div className="crop-guide-mini">
                        <span><strong>Planting:</strong> {item.planting_time || "-"}</span>
                        <span><strong>Spacing:</strong> {item.spacing || "-"}</span>
                        <span><strong>Watering:</strong> {item.watering || "-"}</span>
                      </div>
                    </td>

                    <td>{item.steps?.length || 0} steps</td>
                    <td>{item.diseases?.length || 0} diseases</td>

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
                          onClick={() => deleteCrop(item.id)}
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
          <div className="modal-card xlarge">
            <div className="modal-header">
              <h3>{editingCrop ? "Edit Crop Guide" : "Add Crop Guide"}</h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="crop-builder-form">
              <div className="form-section">
                <h4 className="form-section-title">Basic Crop Information</h4>

                <div className="news-form-grid">
                  <div className="form-group">
                    <label>Crop Name</label>
                    <input
                      type="text"
                      name="crop_name"
                      placeholder="Enter crop name"
                      value={formData.crop_name}
                      onChange={handleCropChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>Planting Time</label>
                    <input
                      type="text"
                      name="planting_time"
                      placeholder="e.g. May–June"
                      value={formData.planting_time}
                      onChange={handleCropChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>Spacing</label>
                    <input
                      type="text"
                      name="spacing"
                      placeholder="e.g. 45cm rows, 15cm plants"
                      value={formData.spacing}
                      onChange={handleCropChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>Watering</label>
                    <input
                      type="text"
                      name="watering"
                      placeholder="e.g. Moderate, avoid overwatering"
                      value={formData.watering}
                      onChange={handleCropChange}
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Short Description</label>
                    <textarea
                      name="description"
                      rows="4"
                      placeholder="Write a short crop description..."
                      value={formData.description}
                      onChange={handleCropChange}
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Upload Crop Image</label>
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
                </div>
              </div>

              <div className="form-section">
                <div className="dynamic-section-header">
                  <h4 className="form-section-title">Growing Steps</h4>
                  <button
                    type="button"
                    className="primary-outline-btn"
                    onClick={addStep}
                  >
                    <FiPlus />
                    <span>Add Step</span>
                  </button>
                </div>

                <div className="dynamic-card-list">
                  {steps.map((step, index) => (
                    <div className="dynamic-entry-card" key={index}>
                      <div className="dynamic-entry-top">
                        <h5>Step {index + 1}</h5>
                        <button
                          type="button"
                          className="table-icon-btn delete"
                          onClick={() => removeStep(index)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>

                      <div className="news-form-grid">
                        

                        <div className="form-group">
                          <label>Step Title</label>
                          <input
                            type="text"
                            placeholder="e.g. Direct Sowing"
                            value={step.step_title}
                            onChange={(e) =>
                              handleStepChange(index, "step_title", e.target.value)
                            }
                          />
                        </div>

                        <div className="form-group full-width">
                          <label>Step Description</label>
                          <textarea
                            rows="4"
                            placeholder="Write step description..."
                            value={step.step_description}
                            onChange={(e) =>
                              handleStepChange(
                                index,
                                "step_description",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-section">
                <div className="dynamic-section-header">
                  <h4 className="form-section-title">Diseases</h4>
                  <button
                    type="button"
                    className="primary-outline-btn"
                    onClick={addDisease}
                  >
                    <FiPlus />
                    <span>Add Disease</span>
                  </button>
                </div>

                <div className="dynamic-card-list">
                  {diseases.map((disease, index) => (
                    <div className="dynamic-entry-card" key={index}>
                      <div className="dynamic-entry-top">
                        <h5>Disease {index + 1}</h5>
                        <button
                          type="button"
                          className="table-icon-btn delete"
                          onClick={() => removeDisease(index)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>

                      <div className="news-form-grid">
                        <div className="form-group">
                          <label>Disease Name</label>
                          <input
                            type="text"
                            placeholder="Disease name"
                            value={disease.disease_name}
                            onChange={(e) =>
                              handleDiseaseChange(
                                index,
                                "disease_name",
                                e.target.value
                              )
                            }
                          />
                        </div>

                        <div className="form-group">
                          <label>Severity</label>
                          <select
                            value={disease.severity}
                            onChange={(e) =>
                              handleDiseaseChange(index, "severity", e.target.value)
                            }
                          >
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                          </select>
                        </div>

                        <div className="form-group full-width">
                          <label>Symptoms</label>
                          <textarea
                            rows="3"
                            placeholder="Symptoms"
                            value={disease.symptoms}
                            onChange={(e) =>
                              handleDiseaseChange(index, "symptoms", e.target.value)
                            }
                          />
                        </div>

                        <div className="form-group full-width">
                          <label>Treatment</label>
                          <textarea
                            rows="3"
                            placeholder="Treatment"
                            value={disease.treatment}
                            onChange={(e) =>
                              handleDiseaseChange(index, "treatment", e.target.value)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="modal-footer">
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
                    : editingCrop
                    ? "Update Crop"
                    : "Save Crop"}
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