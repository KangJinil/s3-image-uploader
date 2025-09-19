import React, { useState } from 'react';
import './ImageGallery.css';

const ImageGallery = ({ images, loading }) => {
  const [selectedImage, setSelectedImage] = useState(null);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i), 2) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (loading) {
    return (
      <div className="gallery-loading">
        <div className="spinner"></div>
        <p>Loading images...</p>
      </div>
    );
  }

  if (!images || images.length === 0) {
    return (
      <div className="gallery-empty">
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
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        <h3>No images uploaded yet</h3>
        <p>Start by uploading your first image</p>
      </div>
    );
  }

  return (
    <>
      <div className="gallery-container">
        <h2 className="gallery-title">Uploaded Images ({images.length})</h2>
        <div className="gallery-grid">
          {images.map((image, index) => (
            <div
              key={image.key || index}
              className="gallery-item"
              onClick={() => setSelectedImage(image)}
            >
              <div className="gallery-image-wrapper">
                <img
                  src={image.url}
                  alt={image.key}
                  loading="lazy"
                  className="gallery-image"
                />
                <div className="gallery-overlay">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </div>
              </div>
              <div className="gallery-item-info">
                <p className="gallery-item-name">
                  {image.key.split('/').pop()}
                </p>
                <p className="gallery-item-size">
                  {formatFileSize(image.size)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedImage && (
        <div
          className="lightbox"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="lightbox-close"
              onClick={() => setSelectedImage(null)}
            >
              ✕
            </button>
            <img
              src={selectedImage.url}
              alt={selectedImage.key}
              className="lightbox-image"
            />
            <div className="lightbox-info">
              <h3>{selectedImage.key.split('/').pop()}</h3>
              <p>Size: {formatFileSize(selectedImage.size)}</p>
              <p>Uploaded: {formatDate(selectedImage.lastModified)}</p>
              <a
                href={selectedImage.url}
                target="_blank"
                rel="noopener noreferrer"
                className="lightbox-download"
              >
                Open in new tab →
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ImageGallery;