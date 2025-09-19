import { S3Client, PutObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';

// AWS S3 configuration
const S3_CONFIG = {
  region: import.meta.env.VITE_AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: import.meta.env.VITE_AWS_ACCESS_KEY_ID || '',
    secretAccessKey: import.meta.env.VITE_AWS_SECRET_ACCESS_KEY || '',
  },
};

const BUCKET_NAME = import.meta.env.VITE_S3_BUCKET_NAME || '';
const UPLOAD_PREFIX = 'uploads/';

// Initialize S3 client
const s3Client = new S3Client(S3_CONFIG);

// Generate unique filename
const generateUniqueFilename = (file) => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const extension = file.name.split('.').pop();
  const sanitizedName = file.name.split('.')[0].replace(/[^a-z0-9]/gi, '_');
  return `${UPLOAD_PREFIX}${timestamp}_${randomString}_${sanitizedName}.${extension}`;
};

// Upload file to S3 with progress tracking
export const uploadToS3 = async (file, onProgress) => {
  if (!BUCKET_NAME) {
    throw new Error('S3 Bucket name is not configured. Please check your environment variables.');
  }

  const uniqueFilename = generateUniqueFilename(file);

  try {
    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: BUCKET_NAME,
        Key: uniqueFilename,
        Body: file,
        ContentType: file.type,
        // ACL removed - configure bucket policy for public access instead
      },
    });

    // Track upload progress
    upload.on('httpUploadProgress', (progress) => {
      if (onProgress) {
        const percentCompleted = Math.round((progress.loaded / progress.total) * 100);
        onProgress(percentCompleted);
      }
    });

    const result = await upload.done();

    // Return the public URL of the uploaded file
    const fileUrl = `https://${BUCKET_NAME}.s3.${S3_CONFIG.region}.amazonaws.com/${uniqueFilename}`;

    return {
      success: true,
      url: fileUrl,
      key: uniqueFilename,
      etag: result.ETag,
    };
  } catch (error) {
    console.error('S3 upload error:', error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

// List all images from S3 bucket
export const listImages = async () => {
  if (!BUCKET_NAME) {
    throw new Error('S3 Bucket name is not configured. Please check your environment variables.');
  }

  try {
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: UPLOAD_PREFIX,
      MaxKeys: 100, // Limit to 100 images for now
    });

    const response = await s3Client.send(command);

    if (!response.Contents) {
      return [];
    }

    // Filter and map the results to return image URLs
    const images = response.Contents
      .filter(item => {
        const key = item.Key.toLowerCase();
        return key.endsWith('.jpg') ||
               key.endsWith('.jpeg') ||
               key.endsWith('.png') ||
               key.endsWith('.gif') ||
               key.endsWith('.webp');
      })
      .map(item => ({
        key: item.Key,
        url: `https://${BUCKET_NAME}.s3.${S3_CONFIG.region}.amazonaws.com/${item.Key}`,
        lastModified: item.LastModified,
        size: item.Size,
      }))
      .sort((a, b) => b.lastModified - a.lastModified); // Sort by newest first

    return images;
  } catch (error) {
    console.error('S3 list error:', error);
    throw new Error(`Failed to list images: ${error.message}`);
  }
};

// Validate file before upload
export const validateFile = (file) => {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

  if (!file) {
    return { valid: false, error: 'No file selected' };
  }

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Please upload JPEG, PNG, GIF, or WebP images only.'
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size exceeds 10MB limit. Current size: ${(file.size / 1024 / 1024).toFixed(2)}MB`
    };
  }

  return { valid: true };
};

// Check if S3 is configured properly
export const isS3Configured = () => {
  return !!(
    import.meta.env.VITE_AWS_ACCESS_KEY_ID &&
    import.meta.env.VITE_AWS_SECRET_ACCESS_KEY &&
    import.meta.env.VITE_S3_BUCKET_NAME &&
    import.meta.env.VITE_AWS_REGION
  );
};