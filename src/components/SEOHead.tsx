import React, { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article' | 'profile';
  ogImage?: string;
  schemaType?: string;
  schemaData?: any;
  breadcrumbs?: Array<{ name: string; item: string }>;
  faqs?: Array<{ question: string; answer: string }>;
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title = 'OpenSourceHub — Open Source AI Models, Autonomous Agents & Tools Search Engine',
  description = 'OpenSourceHub is the premier search engine and index for open-source AI models (DeepSeek, Llama, Qwen), autonomous agents (OpenHands, CrewAI), GitHub repositories, Hugging Face checkpoints, MCP servers, and developer tools.',
  keywords = 'open source AI, AI models, LLMs, DeepSeek R1, Llama 3.3, Qwen 2.5, autonomous AI agents, OpenHands, CrewAI, MCP servers, Hugging Face, GitHub repositories, AI search engine',
  canonicalPath = '/',
  ogType = 'website',
  ogImage = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  schemaType = 'WebSite',
  schemaData,
  breadcrumbs,
  faqs
}) => {
  useEffect(() => {
    // 1. Title
    document.title = title;

    // Helper function for meta elements
    const setMetaTag = (selector: string, attrName: string, attrValue: string, content: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Helper function for link elements
    const setLinkTag = (rel: string, href: string, extraAttrs?: Record<string, string>) => {
      let selector = `link[rel="${rel}"]`;
      if (extraAttrs?.hreflang) {
        selector += `[hreflang="${extraAttrs.hreflang}"]`;
      }
      let el = document.querySelector(selector) as HTMLLinkElement | null;
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        if (extraAttrs) {
          Object.keys(extraAttrs).forEach(k => el!.setAttribute(k, extraAttrs[k]));
        }
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    // 2. Base Meta
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', keywords);
    setMetaTag('meta[name="robots"]', 'name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');

    // 3. Canonical & Hreflang
    const baseUrl = 'https://opensourcehub.in';
    const fullCanonical = `${baseUrl}${canonicalPath.startsWith('/') ? canonicalPath : '/' + canonicalPath}`;
    setLinkTag('canonical', fullCanonical);
    setLinkTag('alternate', fullCanonical, { hreflang: 'x-default' });
    setLinkTag('alternate', fullCanonical, { hreflang: 'en' });
    setLinkTag('alternate', fullCanonical, { hreflang: 'en-US' });

    // 4. Open Graph Tags
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', fullCanonical);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', 'OpenSourceHub');

    // 5. Twitter Card Tags
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:site"]', 'name', 'twitter:site', '@OpenSourceHubAI');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

    // 6. JSON-LD Schemas
    const existingScript = document.getElementById('json-ld-dynamic-head');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'json-ld-dynamic-head';
    script.type = 'application/ld+json';

    const schemas: any[] = [];

    // Main schema
    if (schemaData) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': schemaType,
        name: 'OpenSourceHub',
        url: fullCanonical,
        description,
        publisher: {
          '@type': 'Organization',
          name: 'OpenSourceHub',
          url: 'https://opensourcehub.in',
          logo: 'https://api.iconify.design/carbon:code.svg',
          contactPoint: [
            {
              '@type': 'ContactPoint',
              contactType: 'general inquiries',
              email: 'contact@opensourcehub.in'
            },
            {
              '@type': 'ContactPoint',
              contactType: 'customer support',
              email: 'support@opensourcehub.in'
            }
          ]
        },
        ...schemaData
      });
    }

    // Breadcrumbs schema
    if (breadcrumbs && breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: b.name,
          item: b.item.startsWith('http') ? b.item : `${baseUrl}${b.item.startsWith('/') ? b.item : '/' + b.item}`
        }))
      });
    }

    // FAQ schema
    if (faqs && faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map(f => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer
          }
        }))
      });
    }

    if (schemas.length > 0) {
      script.textContent = JSON.stringify(schemas.length === 1 ? schemas[0] : { '@context': 'https://schema.org', '@graph': schemas });
      document.head.appendChild(script);
    }
  }, [title, description, keywords, canonicalPath, ogType, ogImage, schemaType, schemaData, breadcrumbs, faqs]);

  return null;
};
