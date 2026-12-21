import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from '../src/App';
import { ABOUT_SEO_TITLE, ABOUT_SEO_DESCRIPTION } from '../src/components/AboutPage';
import { BLOG_POSTS } from '../src/data/blogPosts';
const origin = 'https://opensourcehub.in';
const esc = (s: string) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function prerenderPublic(dir: string) {
  const file = join(dir,'index.html');
  if (!existsSync(file)) return;
  const template = readFileSync(file,'utf8');
  const core = [
    ['/','OpenSourceHub','Explore AI models, agents and developer tools.'],
    ['/trending','Trending projects','Explore trending AI models, agents and repositories.'],
    ['/agents','AI agents','Explore agent frameworks and automation projects.'],
    ['/benchmarks','Model benchmarks','Compare available model benchmark results and check their methodology.'],
    ['/compare','Compare AI models','Compare model specifications, licenses and hardware requirements.'],
    ['/companies','AI organizations','Explore organizations publishing AI models and developer tools.'],
    ['/blog','AI guides','Read practical guides about local models, software licenses and AI tools.'],
    ['/about','About OpenSourceHub',ABOUT_SEO_DESCRIPTION],
    ['/docs','Documentation','Learn how to search and use the directory.'],
    ['/privacy','Privacy policy','Read about search data, browser storage and advertising choices.'],
    ['/terms','Terms of use','Read the conditions for using OpenSourceHub.'],
    ['/contact','Contact','Contact OpenSourceHub for support or corrections.']
  ];
  const posts = BLOG_POSTS.map(p => ['/blog/'+encodeURIComponent(p.slug),p.title,p.excerpt,p.content]);
  const routes = [...core,...posts];
  if (new Set(routes.map(([p]) => p)).size !== routes.length) throw new Error('Duplicate public route');
  const nav = '<nav>'+core.map(([p,t])=>'<a href="'+p+'">'+esc(t)+'</a> ').join('')+'</nav>';
  const links = '<ul>'+BLOG_POSTS.map(p=>'<li><a href="/blog/'+encodeURIComponent(p.slug)+'">'+esc(p.title)+'</a></li>').join('')+'</ul>';
  for (const [path,title,desc,content] of [...routes,['/search','Search','Search the AI directory.'],['/404','Page not found','This page could not be found.']]) {
    const indexable = path !== '/search' && path !== '/404';
    const canonical = origin+path;
    const documentTitle = path === '/about' ? ABOUT_SEO_TITLE : title+' | OpenSourceHub';
    const socialTitle = path === '/about' ? ABOUT_SEO_TITLE : title;
    let html = template.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+esc(documentTitle)+'</title>')
      .replace(/(<meta name="description" content=")[^"]*"/,(_,a)=>a+esc(desc)+'"')
      .replace(/(<link rel="canonical" href=")[^"]*"/,(_,a)=>a+canonical+'"')
      .replace(/(<link rel="alternate" hreflang="[^"]+" href=")[^"]*"/g,(_,a)=>a+canonical+'"')
      .replace(/(<meta property="og:url" content=")[^"]*"/,(_,a)=>a+canonical+'"')
      .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*"/g,(_,a)=>a+esc(socialTitle)+'"')
      .replace(/(<meta (?:property="og:description"|name="twitter:description") content=")[^"]*"/g,(_,a)=>a+esc(desc)+'"');
    if (!indexable) html=html.replace(/(<meta name="robots" content=")[^"]*"/,(_,a)=>a+'noindex, follow"').replace(/<script\b[^>]*src="https:\/\/pagead2\.googlesyndication\.com\/[^"]*"[^>]*><\/script>/g,'');
    const body='<main class="max-w-4xl mx-auto p-6 space-y-4">'+nav+'<h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p>'+(content?'<article class="whitespace-pre-wrap">'+esc(content)+'</article>':'')+((path==='/'||path==='/blog')?links:'')+'</main>';
    const rendered = indexable ? renderToString(React.createElement(App, { initialPath: path })) : body;
    html=html.replace('<div id="root"></div>',()=>'<div id="root"'+(indexable?' data-rendered-path="'+path+'"':'')+'>'+rendered+'</div>');
    if(path==='/404') html=html.replace(/<script\b[^>]*type="module"[^>]*>[\s\S]*?<\/script>/g,'');
    if (!html.includes('<link rel="canonical" href="'+canonical+'"')) throw new Error('Invalid canonical URL: '+path);
    if (!/<h1[\s>]/.test(html)) throw new Error('Missing H1 in generated HTML: '+path);
    const dest=path==='/'?file:join(dir,path.slice(1)+'.html');
    mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,html);
  }
  writeFileSync(join(dir,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(([p])=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>');
}
