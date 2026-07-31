# OpenSourceHub Cloudflare Worker Search API

Production-ready Cloudflare Worker backend search API for **OpenSourceHub**. High-performance search aggregator that fetches repositories and models in parallel across GitHub REST Search API and Hugging Face API with query normalization, intelligent domain expansion, deduplication, quality-based ranking, and Cloudflare KV caching.

---

## 🚀 Architecture & Workflow

```
User GET /search?q=<query>
  │
  ├── 1. Normalize query (e.g. "Text To Video" -> "text-to-video")
  │
  ├── 2. Check Cloudflare KV Cache (`CACHE` namespace)
  │     ├── Cache HIT ──> Return cached JSON response
  │     └── Cache MISS
  │           │
  │           ├── 3. Expand Query (Domain synonyms & terms)
  │           │
  │           ├── 4. Parallel Requests (Promise.all)
  │           │     ├── GitHub REST Search API (`GITHUB_TOKEN`)
  │           │     └── Hugging Face Models API (`HUGGINGFACE_TOKEN`)
  │           │
  │           ├── 5. Merge & Deduplicate by owner + repo slug
  │           │
  │           ├── 6. Multi-Factor Ranking
  │           │     1. GitHub Stars (descending)
  │           │     2. Repository Quality Score (description, license, verified)
  │           │     3. Recent Updates (descending)
  │           │     4. Hugging Face Likes (descending)
  │           │
  │           ├── 7. Limit to Top 100 items
  │           │
  │           ├── 8. Async write to Cloudflare KV Cache (24-hour TTL)
  │           │
  │           └── 9. Return structured JSON response with CORS headers
```

---

## 🛠️ Project Structure

```text
opensourcehub-worker/
├── src/
│   └── worker.js         # Pure ES Module Cloudflare Worker
├── .github/
│   └── workflows/
│       └── deploy.yml    # Automatic GitHub Actions deployment
├── package.json          # Node dependencies & npm scripts
├── wrangler.jsonc        # Cloudflare Wrangler v4 configuration
├── .gitignore            # Git exclusion definitions
├── README.md             # Documentation & deployment guide
└── LICENSE               # MIT License
```

---

## 📋 Prerequisites

- **Node.js** `^20.0.0` or later
- **Cloudflare Account** with Workers & KV enabled
- **GitHub Personal Access Token** (`GITHUB_TOKEN`) with `public_repo` read access
- **Hugging Face API Token** (`HUGGINGFACE_TOKEN`)

---

## 🔧 Installation & Local Setup

```bash
# Clone the repository
git clone https://github.com/your-username/opensourcehub-worker.git
cd opensourcehub-worker

# Install dependencies
npm install

# Test worker syntax validity
npm run lint

# Run local development server using Wrangler
npm run dev
```

---

## 🔑 Cloudflare Secrets & Environment Variables

Configure API tokens in Cloudflare Secrets using Wrangler CLI:

```bash
# Set GitHub secret token
npx wrangler secret put GITHUB_TOKEN

# Set Hugging Face secret token
npx wrangler secret put HUGGINGFACE_TOKEN
```

---

## 📦 Cloudflare KV Setup

1. Create a KV namespace via Wrangler:
   ```bash
   npx wrangler kv:namespace create CACHE
   ```
2. Copy the resulting `id` into `wrangler.jsonc`:
   ```jsonc
   "kv_namespaces": [
     {
       "binding": "CACHE",
       "id": "<YOUR_KV_NAMESPACE_ID>"
     }
   ]
   ```

---

## 🚀 Deployment

### Direct Deployment via Wrangler CLI

```bash
npm run deploy
```

### Automatic Deployment via GitHub Actions

This repository includes a preconfigured GitHub Actions workflow in `.github/workflows/deploy.yml`. 

To activate automatic deployments:

1. Add secret keys to your GitHub repository settings under **Settings > Secrets and variables > Actions**:
   - `CLOUDFLARE_API_TOKEN`: Cloudflare API token with `Workers Scripts: Edit` permissions.
   - `CLOUDFLARE_ACCOUNT_ID`: Your Cloudflare Account ID.
2. Push your changes to the `main` branch.

---

## 📡 API Reference

### `GET /search?q=<query>`

#### Example Request
```bash
curl -s "https://opensourcehub-api.living-spatula.workers.dev/search?q=Text+to+Video"
```

#### Example Response
```json
{
  "success": true,
  "query": "Text to Video",
  "normalizedQuery": "text-to-video",
  "cached": false,
  "count": 100,
  "results": [
    {
      "id": "gh-1195360525",
      "type": "github",
      "repository": "calesthio/OpenMontage",
      "name": "OpenMontage",
      "description": "World's first open-source, agentic video production system.",
      "owner": "calesthio",
      "stars": 1420,
      "forks": 128,
      "language": "Python",
      "license": "MIT",
      "updatedAt": "2026-07-30T14:22:00.000Z",
      "homepage": "https://github.com/calesthio/OpenMontage",
      "githubUrl": "https://github.com/calesthio/OpenMontage",
      "huggingfaceUrl": null,
      "avatar": "https://avatars.githubusercontent.com/u/12345678",
      "topics": ["text-to-video", "video-generation", "agent"],
      "downloads": 0,
      "likes": 1420,
      "verified": true
    }
  ]
}
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
