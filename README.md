# ScreenCapture API - Screenshot Micro-SaaS

> Fast, reliable, and developer-friendly screenshot API. Capture any webpage with a simple API call.

## 🚀 Features

- **Fast Screenshot Capture** - Screenshots in under 2 seconds
- **Multiple Formats** - PNG, JPG, PDF, and WebP support
- **Device Emulation** - Desktop, tablet, and mobile viewports
- **Full-Page Capture** - Capture entire scrollable pages
- **Custom Dimensions** - Specify exact width and height
- **RESTful API** - Simple, predictable API design
- **Usage Tracking** - Monitor your API usage in real-time
- **Subscription Management** - Stripe-powered billing
- **Rate Limiting** - Tier-based rate limiting with Redis
- **User Dashboard** - Manage API keys and view analytics

## 📋 Tech Stack

### Backend
- **Node.js** with Express.js
- **PostgreSQL** - User data and usage tracking
- **Redis** - Rate limiting and caching
- **Puppeteer** - Headless browser for screenshots
- **Stripe** - Payment processing
- **JWT** - Authentication
- **Sequelize** - ORM

### Frontend
- **Next.js** - React framework
- **Tailwind CSS** - Styling
- **Axios** - API client
- **React Hot Toast** - Notifications

## 🛠️ Installation

### Prerequisites
- Node.js 18+
- PostgreSQL 13+
- Redis 6+
- Stripe account

### Backend Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd screencapture-api
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Create `.env` file in backend directory:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/screencapture

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-key

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Add other variables from .env.example
```

5. Start the backend server:
```bash
npm run dev
```

The API will be available at `http://localhost:3001`

### Frontend Setup

1. Install frontend dependencies:
```bash
cd frontend
npm install
```

2. Create `.env.local` file:
```bash
cp .env.example .env.local
```

3. Configure environment variables:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 📖 API Documentation

### Authentication

All API requests require an API key. Include it in the `X-API-Key` header:

```bash
curl -H "X-API-Key: your_api_key_here" \
  https://api.screencapture.app/api/v1/screenshot
```

### Capture Screenshot

**POST /api/v1/screenshot**

```bash
curl -X POST https://api.screencapture.app/api/v1/screenshot \
  -H "X-API-Key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "format": "png",
    "width": 1920,
    "height": 1080,
    "fullPage": false,
    "device": "desktop"
  }' \
  --output screenshot.png
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `url` | string | Yes | The URL to capture |
| `format` | string | No | Output format: png, jpg, pdf, webp (default: png) |
| `width` | number | No | Width in pixels (100-3840) |
| `height` | number | No | Height in pixels (100-2160) |
| `fullPage` | boolean | No | Capture full scrollable page (default: false) |
| `device` | string | No | Device preset: desktop, tablet, mobile |
| `quality` | number | No | Image quality 0-100 (default: 80) |

### Rate Limits

| Plan | Monthly Limit | Hourly Limit |
|------|--------------|--------------|
| Free | 100 | 10/hour |
| Starter | 1,000 | 100/hour |
| Pro | 5,000 | 500/hour |
| Business | 20,000 | 1,000/hour |

## 🚢 Deployment

### Deploy to Railway

1. Create a new project on [Railway](https://railway.app)

2. Add PostgreSQL database:
   - Click "New" → "Database" → "PostgreSQL"

3. Add Redis:
   - Click "New" → "Database" → "Redis"

4. Deploy from GitHub:
   - Click "New" → "GitHub Repo"
   - Select your repository

5. Add environment variables:
   - Go to project settings → Variables
   - Add all variables from `.env.example`

6. Railway will automatically deploy your app

### Deploy Frontend to Vercel

1. Import your repository on [Vercel](https://vercel.com)

2. Set build settings:
   - Framework Preset: Next.js
   - Root Directory: `frontend`

3. Add environment variables:
   - `NEXT_PUBLIC_API_URL`: Your Railway backend URL

4. Deploy!

### Docker Deployment

Build and run with Docker:

```bash
docker build -t screencapture-api .
docker run -p 3001:3001 --env-file backend/.env screencapture-api
```

## 🧪 Testing

Run backend tests:

```bash
cd backend
npm test
```

## 📊 Project Structure

```
screencapture-api/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Auth, rate limiting, errors
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Helper functions
│   │   └── server.js        # Entry point
│   ├── tests/               # Test files
│   └── package.json
├── frontend/
│   ├── components/          # React components
│   ├── lib/                 # Utilities
│   ├── pages/               # Next.js pages
│   ├── styles/              # CSS files
│   └── package.json
├── Dockerfile
├── railway.json
└── README.md
```

## 🔐 Security

- API keys are securely generated and stored
- Passwords are hashed with bcrypt
- JWT tokens for web authentication
- Rate limiting to prevent abuse
- Input validation on all endpoints
- HTTPS only in production
- Blocked localhost/internal IPs in screenshot service

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For support, email support@screencapture.app or open an issue on GitHub.

## 🗺️ Roadmap

- [ ] Webhook notifications
- [ ] Batch processing
- [ ] Custom CSS injection
- [ ] Screenshot scheduling
- [ ] OCR text extraction
- [ ] Video recording
- [ ] S3 storage integration

---

Built with ❤️ by the ScreenCapture team
