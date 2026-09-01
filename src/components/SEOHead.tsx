import React, { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article' | 'profile';
  ogImage?: string;
  ogImageAlt?: string;
  schemaType?: string;
  schemaData?: any;
  breadcrumbs?: Array<{ name: string; item: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title = 'OpenSourceHub — Open Source AI Models, Autonomous Agents & Developer Tools',
  description = 'Discover, compare, and deploy open-source AI models (DeepSeek, Llama 3.3, Qwen 2.5), autonomous agents (OpenHands, CrewAI), GitHub trending repositories, Hugging Face checkpoints, MCP servers, and developer tools.',
  keywords = 'open source AI, AI models, LLMs, DeepSeek R1, Llama 3.3, Qwen 2.5, Gemma 2, autonomous AI agents, OpenHands, CrewAI, AutoGen, Model Context Protocol, MCP servers, Hugging Face, GitHub trending repositories, AI search engine',
  canonicalPath = '/',
  ogType = 'website',
  ogImage = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  ogImageAlt = 'OpenSourceHub — Open Source AI Index & Search Engine',
  schemaType = 'WebSite',
  schemaData,
  breadcrumbs,
  faqs,
  author = 'OpenSourceHub Community',
  publishedTime,
  modifiedTime
}) => {
  useEffect(() => {
    // 1. Title Tag
    document.title = title;

    // Helper for Meta tags
    const setMetaTag = (selector: string, attrName: string, attrValue: string, content: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Helper for Link tags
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
          Object.keys(extraAttrs).forEach((k) => el!.setAttribute(k, extraAttrs[k]));
        }
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    // 2. Base SEO Meta Tags
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', keywords);
    setMetaTag('meta[name="author"]', 'name', 'author', author);
    setMetaTag('meta[name="robots"]', 'name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    setMetaTag('meta[name="application-name"]', 'name', 'application-name', 'OpenSourceHub');

    // 3. GEO (Geographic & Localization) Meta Tags
    setMetaTag('meta[name="geo.region"]', 'name', 'geo.region', 'US;IN;EU;GB;CA;AU');
    setMetaTag('meta[name="geo.placename"]', 'name', 'geo.placename', 'Global AI Community');
    setMetaTag('meta[name="geo.position"]', 'name', 'geo.position', '37.7749;-122.4194');
    setMetaTag('meta[name="ICBM"]', 'name', 'ICBM', '37.7749, -122.4194');

    // 4. Canonical & Hreflang Tags
    const baseUrl = 'https://opensourcehub.in';
    const fullCanonical = `${baseUrl}${canonicalPath.startsWith('/') ? canonicalPath : '/' + canonicalPath}`;
    setLinkTag('canonical', fullCanonical);
    setLinkTag('alternate', fullCanonical, { hreflang: 'x-default' });
    setLinkTag('alternate', fullCanonical, { hreflang: 'en' });
    setLinkTag('alternate', fullCanonical, { hreflang: 'en-US' });
    setLinkTag('alternate', fullCanonical, { hreflang: 'en-GB' });
    setLinkTag('alternate', fullCanonical, { hreflang: 'en-CA' });
    setLinkTag('alternate', fullCanonical, { hreflang: 'en-AU' });
    setLinkTag('alternate', fullCanonical, { hreflang: 'en-IN' });

    // 5. Open Graph Tags
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', fullCanonical);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', ogImageAlt);
    setMetaTag('meta[property="og:image:width"]', 'property', 'og:image:width', '1200');
    setMetaTag('meta[property="og:image:height"]', 'property', 'og:image:height', '630');
    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', 'OpenSourceHub');
    setMetaTag('meta[property="og:locale"]', 'property', 'og:locale', 'en_US');

    if (publishedTime) {
      setMetaTag('meta[property="article:published_time"]', 'property', 'article:published_time', publishedTime);
    }
    if (modifiedTime) {
      setMetaTag('meta[property="article:modified_time"]', 'property', 'article:modified_time', modifiedTime);
    }

    // 6. Twitter / X Cards
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:site"]', 'name', 'twitter:site', '@OpenSourceHubAI');
    setMetaTag('meta[name="twitter:creator"]', 'name', 'twitter:creator', '@OpenSourceHubAI');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);
    setMetaTag('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', ogImageAlt);

    // 7. Dynamic JSON-LD Schemas (SEO / GEO / AEO Structured Data)
    const existingScript = document.getElementById('json-ld-dynamic-head');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'json-ld-dynamic-head';
    script.type = 'application/ld+json';

    const graph: any[] = [];

    // Main Item Schema
    if (schemaData) {
      graph.push({
        '@context': 'https://schema.org',
        '@type': schemaType,
        '@id': `${fullCanonical}#primary-entity`,
        name: title.split('—')[0].trim(),
        url: fullCanonical,
        description,
        publisher: {
          '@type': 'Organization',
          name: 'OpenSourceHub',
          url: baseUrl,
          logo: 'https://api.iconify.design/carbon:code.svg'
        },
        ...schemaData
      });
    }

    // Breadcrumbs Schema
    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        '@id': `${fullCanonical}#breadcrumbs`,
        itemListElement: breadcrumbs.map((b, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: b.name,
          item: b.item.startsWith('http') ? b.item : `${baseUrl}${b.item.startsWith('/') ? b.item : '/' + b.item}`
        }))
      });
    }

    // FAQPage & Speakable Schema for AEO (Answer Engine Optimization)
    if (faqs && faqs.length > 0) {
      graph.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${fullCanonical}#faq`,
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer
          }
        })),
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['h1', '.aeo-answer', '.faq-answer', 'p']
        }
      });
    }

    if (graph.length > 0) {
      script.textContent = JSON.stringify(
        graph.length === 1 ? graph[0] : { '@context': 'https://schema.org', '@graph': graph }
      );
      document.head.appendChild(script);
    }
  }, [
    title,
    description,
    keywords,
    canonicalPath,
    ogType,
    ogImage,
    ogImageAlt,
    schemaType,
    schemaData,
    breadcrumbs,
    faqs,
    author,
    publishedTime,
    modifiedTime
  ]);

  return null;
};
