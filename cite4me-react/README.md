# Cite4Me - React SPA (100% Client-Side)

A modern React single-page application for generating academic research citations. **Completely client-side** - no backend required!

## How It Works

1. **User provides GitHub token** - Used to access Azure AI inference API (free tier available)
2. **Generate search queries** - Azure AI generates optimized OpenAlex search queries
3. **Fetch citations** - OpenAlex API returns academic papers matching the queries
4. **Display results** - APA-formatted citations displayed to the user

All processing happens in your browser. Your GitHub token is stored only in your browser's localStorage.

## Setup

### Prerequisites
- Node.js 16+ and npm

### Installation

1. Navigate to the React directory:
```bash
cd cite4me-react
```

2. Install dependencies:
```bash
npm install
```

### Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Building for Production

Build the optimized production bundle:
```bash
npm run build
```

The build output will be in the `dist/` folder, which can be deployed to any static hosting service.

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
cite4me-react/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx              - Top navigation bar
│   │   ├── SearchSection.jsx       - Search input and submission
│   │   ├── ResponseSection.jsx     - Display search results
│   │   └── ApiKeysModal.jsx        - GitHub token management
│   ├── utils/
│   │   ├── generateQueries.js      - Azure AI query generation
│   │   └── generateCitations.js    - OpenAlex citation fetching
│   ├── config.js                   - Configuration (legacy, can be removed)
│   ├── App.jsx                     - Main app component
│   ├── index.css                   - Tailwind CSS
│   └── main.jsx                    - React entry point
├── index.html                      - HTML template
├── package.json                    - Dependencies and scripts
├── vite.config.js                  - Vite configuration
├── tailwind.config.js              - Tailwind CSS configuration
└── postcss.config.js               - PostCSS configuration
```

## Features

✅ **100% Client-Side** - No server required
✅ **GitHub Token Authentication** - Access Azure AI inference API
✅ **Search Query Generation** - AI-powered search query creation
✅ **Citation Fetching** - OpenAlex academic database integration
✅ **APA Formatting** - Professional citation format
✅ **Responsive Design** - Works on desktop and mobile
✅ **Local Storage** - Secure token storage in your browser

## Getting Started

### 1. Get a GitHub Token

1. Go to [github.com/settings/tokens](https://github.com/settings/tokens)
2. Click "Generate new token" → "Generate new token (classic)"
3. Name it "Cite4Me"
4. **No scopes needed** - just save the token
5. Copy the token (`ghp_...`)

### 2. Run the App

```bash
npm run dev
```

### 3. Add Your GitHub Token

1. Click the menu button (☰) → "Manage API Keys"
2. Paste your GitHub token
3. Click "Save Token"

### 4. Search Academic Papers

1. Enter your research statement
2. Your GitHub token will be used for Azure AI
3. Click "Search Academic Papers"
4. Get APA-formatted citations!

## Configuration

No backend configuration needed! The app connects directly to:
- **Azure AI Inference API** - GPT-4.1 via GitHub Models
- **OpenAlex API** - Free academic paper database

## Deployment

Deploy the static `dist/` folder to any of these services:

- **GitHub Pages** - Free, integrated with GitHub
- **Vercel** - Fast, serverless, free tier
- **Netlify** - Simple, free tier available
- **AWS S3 + CloudFront** - Scalable, pay-as-you-go
- **Firebase Hosting** - Google's offering, free tier
- **Any static web host** - HTML, CSS, JS only

### Example: Deploy to GitHub Pages

```bash
npm run build
# Then push the dist/ folder to your gh-pages branch
```

### Example: Deploy to Vercel

```bash
npm install -g vercel
npm run build
vercel --prod
```

## Troubleshooting

### "401 Unauthorized" Error
- Make sure your GitHub token is valid
- Token might have expired - generate a new one
- Check you're using a "classic" personal access token

### "OpenAlex API Error"
- The OpenAlex API might be down
- Try again in a few moments
- Check [status.openalex.org](https://status.openalex.org)

### Token Not Being Used
- Clear your browser's localStorage: F12 → Application → Local Storage → Delete
- Re-enter your GitHub token
- Make sure the token is valid and hasn't expired

## API References

- **Azure AI Inference** - [Inference API docs](https://github.com/marketplace/models)
- **OpenAlex** - [API documentation](https://docs.openalex.org)
- **GPT-4.1** via GitHub Models - [GitHub Models](https://github.com/marketplace/models)

## License

MIT
