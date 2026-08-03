import React, { useState } from "react";

export default function PhotoUpload({ value, onChange, label = "Add a photo" }) {
  const [preview, setPreview] = useState(value || null);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      alert("Please choose an image under 4MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
      onChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="photo-upload">
      {preview ? (
        <div className="photo-preview-wrap">
          <img src={preview} alt="preview" className="photo-preview" />
          <button type="button" className="btn-ghost small" onClick={() => { setPreview(null); onChange(""); }}>
            Remove photo
          </button>
        </div>
      ) : (
        <label className="photo-upload-box">
          <span className="upload-icon">📷</span>
          <span>{label}</span>
          <input type="file" accept="image/*" onChange={handleFile} hidden />
        </label>
      )}
    </div>
  );
}
