import React, { useState, useRef } from 'react';
import { uploadToS3, validateFile } from '../services/s3Service';
import './ImageUpload.css';

const ImageUpload = ({ onUploadSuccess }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file) => {
    setError(null);

    // Validate file
    const validation = validateFile(file);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview({
        url: reader.result,
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB'
      });
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!preview || !fileInputRef.current.files[0]) {
      setError('No file selected');
      return;
    }

    setUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      const file = fileInputRef.current.files[0];
      const result = await uploadToS3(file, (progress) => {
        setUploadProgress(progress);
      });

      if (result.success) {
        // Notify parent component about successful upload
        if (onUploadSuccess) {
          onUploadSuccess(result);
        }

        // Reset component state
        setPreview(null);
        setUploadProgress(0);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleRemovePreview = () => {
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="upload-container">
      <div
        className={`dropzone ${isDragging ? 'dragging' : ''} ${preview ? 'has-preview' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => !preview && fileInputRef.current.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInputChange}
          style={{ display: 'none' }}
        />

        {!preview ? (
          <div className="dropzone-content">
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <h3>Drag & Drop your image here</h3>
            <p>or click to browse</p>
            <p className="file-info">Supported: JPEG, PNG, GIF, WebP (Max 10MB)</p>
          </div>
        ) : (
          <div className="preview-container">
            <img src={preview.url} alt={preview.name} className="preview-image" />
            <div className="preview-info">
              <p className="preview-name">{preview.name}</p>
              <p className="preview-size">{preview.size}</p>
            </div>
            <button
              className="remove-preview"
              onClick={(e) => {
                e.stopPropagation();
                handleRemovePreview();
              }}
              disabled={uploading}
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {preview && (
        <button
          className={`upload-button ${uploading ? 'uploading' : ''}`}
          onClick={handleUpload}
          disabled={uploading}
        >
          {uploading ? `Uploading... ${uploadProgress}%` : 'Upload to S3'}
        </button>
      )}

      {uploading && (
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
};

export default ImageUpload;