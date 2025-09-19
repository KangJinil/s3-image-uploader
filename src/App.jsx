import React, { useState, useEffect } from 'react';
import ImageUpload from './components/ImageUpload';
import ImageGallery from './components/ImageGallery';
import { listImages, isS3Configured } from './services/s3Service';
import './App.css';

function App() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [showConfigWarning, setShowConfigWarning] = useState(false);

  // Check S3 configuration on mount
  useEffect(() => {
    const configured = isS3Configured();
    setIsConfigured(configured);
    if (!configured) {
      setShowConfigWarning(true);
    } else {
      fetchImages();
    }
  }, []);

  // Fetch images from S3
  const fetchImages = async () => {
    setLoading(true);
    try {
      const fetchedImages = await listImages();
      setImages(fetchedImages);
    } catch (error) {
      console.error('Failed to fetch images:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle successful upload
  const handleUploadSuccess = (result) => {
    // Add the new image to the list (optimistic update)
    const newImage = {
      key: result.key,
      url: result.url,
      lastModified: new Date(),
      size: 0, // Size will be updated on next fetch
    };
    setImages(prevImages => [newImage, ...prevImages]);

    // Fetch fresh data from S3
    setTimeout(fetchImages, 1000);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>S3 Image Uploader</h1>
        <p>Upload and manage your images with AWS S3</p>
      </header>

      {showConfigWarning && (
        <div className="config-warning">
          <div className="config-warning-content">
            <h3>⚠️ AWS S3 Configuration Required</h3>
            <p>To use this application, you need to set up your AWS S3 credentials.</p>
            <p>Please create a <code>.env</code> file in the project root with the following variables:</p>
            <pre>{`VITE_AWS_REGION=your-region
VITE_AWS_ACCESS_KEY_ID=your-access-key
VITE_AWS_SECRET_ACCESS_KEY=your-secret-key
VITE_S3_BUCKET_NAME=your-bucket-name`}</pre>
            <p className="security-note">
              <strong>Security Note:</strong> This is a demo application. For production use,
              implement server-side authentication or use AWS Cognito for secure credential management.
            </p>
            <button
              className="config-dismiss"
              onClick={() => {
                setShowConfigWarning(false);
                window.location.reload();
              }}
            >
              I've added the configuration → Refresh
            </button>
          </div>
        </div>
      )}

      <main className="app-main">
        {isConfigured ? (
          <>
            <section className="upload-section">
              <ImageUpload onUploadSuccess={handleUploadSuccess} />
            </section>

            <section className="gallery-section">
              <ImageGallery images={images} loading={loading} />
            </section>
          </>
        ) : (
          !showConfigWarning && (
            <div className="config-check">
              <div className="spinner"></div>
              <p>Checking configuration...</p>
            </div>
          )
        )}
      </main>

      <footer className="app-footer">
        <p>Built with React + Vite + AWS S3</p>
        <p className="footer-links">
          <a
            href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            S3 Hosting Guide
          </a>
          {' | '}
          <a
            href="https://vitejs.dev"
            target="_blank"
            rel="noopener noreferrer"
          >
            Vite Docs
          </a>
          {' | '}
          <a
            href="https://react.dev"
            target="_blank"
            rel="noopener noreferrer"
          >
            React Docs
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;