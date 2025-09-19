# React S3 Image Uploader

A modern, responsive image upload application built with React and Vite that allows users to upload images directly to AWS S3 and view them in a gallery.

## Features

- 🎯 **Drag & Drop Upload**: Intuitive drag-and-drop interface for image uploads
- 📸 **Image Gallery**: Beautiful grid layout with lightbox for viewing images
- ⚡ **Real-time Progress**: Upload progress tracking with visual feedback
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices
- 🎨 **Modern UI**: Clean, gradient-based design with smooth animations
- 🔒 **File Validation**: Automatic file type and size validation
- 🌙 **Dark Mode Support**: Automatic dark mode based on system preferences

## Prerequisites

- Node.js 18+ and npm
- AWS Account with S3 access
- Basic knowledge of AWS S3 and IAM

## Quick Start

1. **Clone and Install**
```bash
git clone [your-repo-url]
cd react-s3-uploader
npm install
```

2. **Configure AWS Credentials**
```bash
cp .env.example .env
# Edit .env with your AWS credentials
```

3. **Run Development Server**
```bash
npm run dev
```

## AWS S3 Setup Guide

### Step 1: Create S3 Bucket

1. Log in to [AWS Console](https://console.aws.amazon.com)
2. Navigate to S3 service
3. Click "Create bucket"
4. Configure:
   - **Bucket name**: Choose a globally unique name (e.g., `my-app-images-bucket`)
   - **Region**: Select your preferred region (e.g., `us-east-1`)
   - **Public access**: Uncheck "Block all public access" (for demo purposes)
   - **Versioning**: Optional but recommended
   - **Encryption**: Enable server-side encryption

### Step 2: Configure Bucket Policy

Add this policy to allow public read access to uploaded images:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::your-bucket-name/uploads/*"
        }
    ]
}
```

### Step 3: Configure CORS

In bucket permissions, add this CORS configuration:

```json
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
        "AllowedOrigins": ["*"],
        "ExposeHeaders": ["ETag"],
        "MaxAgeSeconds": 3000
    }
]
```

### Step 4: Create IAM User

1. Go to IAM service in AWS Console
2. Create a new user with programmatic access
3. Attach a custom policy:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:PutObject",
                "s3:PutObjectAcl",
                "s3:GetObject",
                "s3:DeleteObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::your-bucket-name",
                "arn:aws:s3:::your-bucket-name/*"
            ]
        }
    ]
}
```

4. Save the Access Key ID and Secret Access Key

### Step 5: Configure Application

Create a `.env` file in the project root:

```env
VITE_AWS_REGION=us-east-1
VITE_AWS_ACCESS_KEY_ID=your-access-key
VITE_AWS_SECRET_ACCESS_KEY=your-secret-key
VITE_S3_BUCKET_NAME=your-bucket-name
```

## Deployment to S3 Static Hosting

### Step 1: Build the Application

```bash
npm run build
```

### Step 2: Enable Static Website Hosting

1. Go to your S3 bucket properties
2. Scroll to "Static website hosting"
3. Enable it with:
   - **Index document**: `index.html`
   - **Error document**: `index.html` (for SPA routing)

### Step 3: Upload Build Files

#### Option A: Using AWS CLI

```bash
# Install AWS CLI if needed
# Configure AWS CLI
aws configure

# Upload files
aws s3 sync dist/ s3://your-bucket-name --delete

# Set correct content types
aws s3 cp s3://your-bucket-name s3://your-bucket-name \
  --recursive --exclude "*" --include "*.html" \
  --content-type "text/html; charset=utf-8" \
  --metadata-directive REPLACE

aws s3 cp s3://your-bucket-name s3://your-bucket-name \
  --recursive --exclude "*" --include "*.js" \
  --content-type "application/javascript; charset=utf-8" \
  --metadata-directive REPLACE

aws s3 cp s3://your-bucket-name s3://your-bucket-name \
  --recursive --exclude "*" --include "*.css" \
  --content-type "text/css; charset=utf-8" \
  --metadata-directive REPLACE
```

#### Option B: Manual Upload

1. Go to S3 Console
2. Open your bucket
3. Upload all files from `dist/` folder
4. Make sure all files are publicly accessible

### Step 4: Access Your Application

Your app will be available at:
`http://your-bucket-name.s3-website-region.amazonaws.com`

## Production Considerations

### Security Best Practices

1. **Never expose AWS credentials in frontend code**
   - Use AWS Cognito for temporary credentials
   - Implement a backend API for S3 operations
   - Use pre-signed URLs for uploads

2. **Implement proper authentication**
   - Add user authentication before allowing uploads
   - Track uploads per user
   - Implement rate limiting

3. **Use CloudFront CDN**
   - Better performance globally
   - HTTPS support
   - Additional security features

### Example: Using Pre-signed URLs (Recommended)

Instead of direct S3 access, create a backend API:

```javascript
// Backend API endpoint
app.post('/get-upload-url', authenticate, async (req, res) => {
  const { fileName, fileType } = req.body;

  const params = {
    Bucket: process.env.S3_BUCKET,
    Key: `uploads/${Date.now()}_${fileName}`,
    ContentType: fileType,
    Expires: 60 // URL expires in 60 seconds
  };

  const uploadUrl = await s3.getSignedUrlPromise('putObject', params);
  res.json({ uploadUrl, key: params.Key });
});
```

### Performance Optimization

1. **Image Optimization**
   - Resize images before upload
   - Convert to WebP format
   - Implement lazy loading

2. **Caching Strategy**
   - Use CloudFront for CDN
   - Set appropriate cache headers
   - Implement service workers

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_AWS_REGION` | AWS region for S3 bucket | `us-east-1` |
| `VITE_AWS_ACCESS_KEY_ID` | AWS IAM access key | `AKIA...` |
| `VITE_AWS_SECRET_ACCESS_KEY` | AWS IAM secret key | `wJal...` |
| `VITE_S3_BUCKET_NAME` | S3 bucket name | `my-images` |

## Troubleshooting

### CORS Errors
- Ensure CORS is properly configured on S3 bucket
- Check that origins match your development/production URLs

### Access Denied
- Verify IAM user permissions
- Check bucket policy allows public read for images
- Ensure credentials in `.env` are correct

### Images Not Loading
- Check if images are publicly accessible
- Verify the bucket region matches your configuration
- Ensure ACL is set to `public-read` during upload

## Tech Stack

- **React 18** - UI framework
- **Vite 5** - Build tool and dev server
- **AWS SDK v3** - AWS S3 integration
- **CSS3** - Styling with modern features

## License

MIT

## Support

For issues and questions, please create an issue in the repository.

---

**⚠️ Security Warning**: This demo app stores AWS credentials in environment variables accessible to the client. For production applications, always use server-side authentication or AWS Cognito for secure credential management.