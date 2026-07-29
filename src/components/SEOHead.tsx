import React, { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  schemaType?: 'SoftwareApplication' | 'WebSite' | 'Organization';
  schemaData?: any;
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title = 'OpenSourceHub — Discover Open Source AI Models, Agents & Developer Tools',
  description = 'OpenSourceHub is the premier platform to search, compare, and discover Open Source AI Models (DeepSeek, Qwen, Llama), Autonomous Agents (OpenHands, CrewAI), GitHub Projects, and Developer Tools.',
  schemaType = 'WebSite',
  schemaData
}) => {
  useEffect(() => {
    document.title = title;

    // Set meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    // Schema.org JSON-LD
    const existingScript = document.getElementById('json-ld-schema');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'json-ld-schema';
    script.type = 'application/ld+json';

    const defaultSchema = {
      '@context': 'https://schema.org',
      '@type': schemaType,
      name: 'OpenSourceHub',
      url: 'https://opensourcehub.dev',
      description: description,
      publisher: {
        '@type': 'Organization',
        name: 'OpenSourceHub Community',
        logo: 'https://api.iconify.design/carbon:code.svg'
      },
      ...schemaData
    };

    script.textContent = JSON.stringify(defaultSchema);
    document.head.appendChild(script);
  }, [title, description, schemaType, schemaData]);

  return null;
};
