# OpenSourceHub Cloudflare Worker Backend API

Production-ready Cloudflare Worker backend search API for [OpenSourceHub](https://opensourcehub-com.vercel.app).

## 🚀 Features

- **Parallel Live Searching**: Simultaneously queries the GitHub REST API and Hugging Face API using `Promise.all()`.
- **Cloudflare KV Caching (`CACHE`)**: Normalizes search queries (e.g., `"Text To Video"` -> `"text-to-video"`) and caches complete search payloads with a 24-hour (86,400s) TTL.
- **Smart Query Expansion**: Automatically expands high-value domain categories (OCR, Text to Video, Trading Agents, MCP, LLM, RAG, etc.) into comprehensive search terms.
- **Deduplication & Smart Ranking**: Deduplicates overlapping repositories between GitHub and Hugging Face (preferring GitHub repos), and ranks candidates by:
  1. GitHub Stars / Likes (Descending)
  2. Repository Quality & Completeness
  3. Last Updated Timestamp
- **Bulletproof CORS & Security**: Configured for `https://opensourcehub-com.vercel.app` and localhost. Keeps `GITHUB_TOKEN` and `HUGGINGFACE_TOKEN` securely server-side.
- **Fault-Tolerant Execution**: Gracefully handles rate limits (429), timeouts, and 5xx API errors without crashing.

---

## 🛠️ Project Structure

```
opensourcehub-worker/
├── src/
│   └── worker.js         # Core ES Module Worker entrypoint
├── wrangler.toml         # Cloudflare Worker & KV configuration
├── package.json          # Dependencies and scripts
├── README.md             # Documentation
└── .gitignore
```

---

## 🔑 Setup & Deployment

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Cloudflare KV
Create a Cloudflare KV namespace using Wrangler:
```bash
npx wrangler kv:namespace create "OPENSOURCEHUB_CACHE_KV"
```
Copy the returned namespace ID into `wrangler.toml`:
```toml
[[kv_namespaces]]
binding = "CACHE"
id = "<YOUR_KV_NAMESPACE_ID>"
```

### 3. Add API Secrets
Set your secret tokens on Cloudflare:
```bash
npx wrangler secret put GITHUB_TOKEN
npx wrangler secret put HUGGINGFACE_TOKEN
```

### 4. Local Development
Run local worker dev server:
```bash
npm run dev
```

### 5. Deploy to Production
Deploy to Cloudflare Workers edge network:
```bash
npm run deploy
```

---

## 📡 API Endpoint

### `GET /search?q=<query>`

#### Query Parameters
- `q`: Search query string (e.g., `ocr`, `text to video`, `trading agent`, `mcp github`)

#### Example Request
```http
GET https://opensourcehub-worker.<your-subdomain>.workers.dev/search?q=text%20to%20video
```

#### Example Response
```json
{
  "success": true,
  "query": "text to video",
  "normalizedQuery": "text-to-video",
  "cached": false,
  "count": 100,
  "results": [
    {
      "id": "gh-71829381",
      "type": "github",
      "repository": "hpcaitech/Open-Sora",
      "name": "Open-Sora",
      "description": "Open-Sora: Democratizing Efficient Video Production for All",
      "owner": "hpcaitech",
      "stars": 18500,
      "forks": 1920,
      "language": "Python",
      "license": "Apache-2.0",
      "updatedAt": "2026-07-28T14:22:00Z",
      "homepage": "https://github.com/hpcaitech/Open-Sora",
      "githubUrl": "https://github.com/hpcaitech/Open-Sora",
      "huggingfaceUrl": null,
      "avatar": "https://avatars.githubusercontent.com/u/1020301?v=4",
      "topics": ["video-generation", "text-to-video", "diffusion-models"],
      "downloads": 0,
      "likes": 18500,
      "verified": true
    }
  ]
}
```

---

## 🔒 License
MIT License. Created for OpenSourceHub.
