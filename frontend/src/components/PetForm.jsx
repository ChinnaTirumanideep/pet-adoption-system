import React, { useState, useEffect } from "react";
import api from "../api/api";

export default function PetForm({
  initial = {},
  onSubmit,
  submitLabel = "Save",
}) {
  const [form, setForm] = useState({
    name: initial.name || "",
    type: initial.type || "",
    breed: initial.breed || "",
    age: initial.age || "",
    description: initial.description || "",
    status: initial.status || "AVAILABLE",
    imageUrl: initial.imageUrl || "", // keep existing image if editing
  });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(initial.imageUrl || null);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    let imageUrl = form.imageUrl;

    // ✅ Step 1: If image selected, upload it first
    if (imageFile) {
      const fd = new FormData();
      fd.append("file", imageFile);

      const upload = await api.post("/pets/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      imageUrl = upload.data; // server returns stored image URL
    }

    // ✅ Step 2: Send final pet data including imageUrl
    const finalBody = { ...form, imageUrl };
    await onSubmit(finalBody);
  }

  return (
    <form className="pet-form" onSubmit={handleSubmit}>
      <label>
        Name
        <input name="name" value={form.name} onChange={handleChange} required />
      </label>

      <label>
        Type
        <input name="type" value={form.type} onChange={handleChange} required />
      </label>

      <label>
        Breed
        <input name="breed" value={form.breed} onChange={handleChange} />
      </label>

      <label>
        Age (years)
        <input
          type="number"
          name="age"
          min="0"
          value={form.age}
          onChange={handleChange}
        />
      </label>

      <label>
        Status
        <select name="status" value={form.status} onChange={handleChange}>
          <option value="AVAILABLE">Available</option>
          <option value="ADOPTED">Adopted</option>
        </select>
      </label>

      <label>
        Description
        <textarea
          name="description"
          rows="3"
          value={form.description}
          onChange={handleChange}
        />
      </label>

      <label className="file-label">
        Pet Image
        <input type="file" accept="image/*" onChange={handleImageChange} />
      </label>

      {preview && <img className="preview-image" src={preview} alt="Preview" />}

      <button type="submit" className="btn-primary full">
        {submitLabel}
      </button>
    </form>
  );
}
