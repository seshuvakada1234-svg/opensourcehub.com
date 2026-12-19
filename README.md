# OpenSourceHub

OpenSourceHub is a web platform for discovering open-source projects, AI models and developer tools.

Live site: https://opensourcehub.in/

## Architecture

React and TypeScript frontend, Vite build, Express server, and a separate Cloudflare Worker search API. Integrations include GitHub, Hugging Face and other developer ecosystems.

## Local development

Install Node.js and Bun, then run `bun install` and `bun run dev`. Review `.env.example` and configure required server-side credentials locally. Never put private tokens in VITE-prefixed variables: these can be exposed to browsers.

Run `bun run lint` for TypeScript checks and `bun run build` for a production build. The build may require external network access. See `opensourcehub-worker/README.md` for worker setup.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## Licensing

Original OpenSourceHub code is licensed under the [MIT License](LICENSE). The worker retains its own MIT license. See [third-party notices](THIRD_PARTY_NOTICES.md) for upstream materials and dependency review status. Respect upstream licenses and API terms.
