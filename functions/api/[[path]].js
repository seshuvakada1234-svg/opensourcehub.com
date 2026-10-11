// Cloudflare Pages Function routing for /api/* requests
// Ensures all /api/* requests return application/json and never fallback to HTML index.html

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/$/, '') || '/';

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  // Handle leaderboard and benchmark routes directly
  if (
    pathname === '/api/leaderboards' ||
    pathname === '/api/leaderboard' ||
    pathname === '/api/benchmarks' ||
    pathname === '/api/leaderboards/models'
  ) {
    const { onRequest: handleLeaderboards } = await import('./leaderboards');
    return await handleLeaderboards(context);
  }

  // Identify category slug
  let categorySlug = url.searchParams.get('slug') || url.searchParams.get('category') || url.searchParams.get('id') || '';
  if (!categorySlug) {
    if (pathname.includes('general-ai-assistant')) {
      categorySlug = 'general-ai-assistant';
    } else if (pathname.includes('general-ai')) {
      categorySlug = 'general-ai';
    } else {
      categorySlug = 'general-ai';
    }
  }

  // Normalize
  categorySlug = categorySlug.toLowerCase().trim();
  const q = (url.searchParams.get('q') || '').toLowerCase().trim();

  // If worker URL or backend origin is configured in environment, forward request
  if (env && env.API_WORKER_URL) {
    try {
      const targetUrl = new URL(request.url);
      targetUrl.hostname = new URL(env.API_WORKER_URL).hostname;
      const workerRes = await fetch(targetUrl.toString(), request);
      const data = await workerRes.json();
      return new Response(JSON.stringify(data), {
        status: workerRes.status,
        headers
      });
    } catch (err) {
      console.warn('[Pages Function Proxy Fallback]', err);
    }
  }

  // Fallback direct live search execution for General AI Assistant and all categories
  try {
    const searchTerm = q || (categorySlug === 'general-ai' || categorySlug === 'general-ai-assistant' ? 'AI Agent' : categorySlug.replace(/-/g, ' '));
    const ghUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(searchTerm)}&sort=stars&order=desc&per_page=50`;
    
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const ghRes = await fetch(ghUrl, {
      headers: {
        'User-Agent': 'OpenSourceHub-PagesFunction/1.0',
        'Accept': 'application/vnd.github.v3+json'
      },
      signal: controller.signal
    });
    clearTimeout(timeout);

    let items = [];
    if (ghRes.ok) {
      const ghData = await ghRes.json();
      items = (ghData.items || []).map((repo) => ({
        id: `github-${repo.id}`,
        slug: repo.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        name: repo.name,
        description: repo.description || 'Open source AI agent repository.',
        logo: repo.owner?.avatar_url || 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png',
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
        watchers: repo.stargazers_count || 0,
        downloads: 0,
        language: repo.language || 'Python',
        license: repo.license?.name || repo.license?.spdx_id || 'MIT',
        updatedAt: repo.pushed_at || repo.updated_at || new Date().toISOString(),
        isOpenSource: true,
        source: 'github',
        company: repo.owner?.login || 'GitHub',
        companyId: (repo.owner?.login || 'github').toLowerCase(),
        topics: repo.topics || ['ai', 'agent'],
        verified: (repo.stargazers_count || 0) > 100
      }));
    }

    const categoryName = categorySlug
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());

    return new Response(JSON.stringify({
      category: {
        id: categorySlug,
        slug: categorySlug,
        name: categoryName
      },
      items,
      githubCount: items.length,
      huggingFaceCount: 0,
      fromCache: false
    }), {
      status: 200,
      headers
    });
  } catch (err) {
    return new Response(JSON.stringify({
      error: 'Failed to process category request',
      details: err?.message || 'Internal server error'
    }), {
      status: 500,
      headers
    });
  }
}
