import assert from 'node:assert/strict';
const base = new URL(process.argv[2] || 'https://opensourcehub.in').origin;
let failures=0;
async function check(name,fn){try{await fn();console.log('PASS',name)}catch(e){failures++;console.error('FAIL',name,e.message)}}
const get=(path,options={})=>fetch(new URL(path,base),{...options,signal:AbortSignal.timeout(25000)});
let urls=[];
await check('sitemap',async()=>{const r=await get('/sitemap.xml');assert.equal(r.status,200);const xml=await r.text();urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);assert.ok(urls.length>=12);assert.equal(new Set(urls).size,urls.length);});
for(const url of urls) await check(url,async()=>{const p=new URL(url);assert.equal(p.origin,'https://opensourcehub.in');const r=await get(p.pathname);assert.equal(r.status,200);const h=await r.text();assert.ok(h.includes('rel="canonical" href="'+url+'"'));assert.ok(/<h1[\s>]/.test(h));assert.ok(!/quge5\.com|5gvci\.com/.test(h));});
await check('ads.txt',async()=>{const r=await get('/ads.txt');assert.equal(r.status,200);assert.ok((await r.text()).includes('google.com, pub-6397085715997255, DIRECT, f08c47fec0942fa0'));});
await check('unknown route',async()=>{assert.equal((await get('/missing-route-regression-check')).status,404)});
await check('leaderboard redirect',async()=>{const r=await get('/leaderboard',{redirect:'manual'});assert.ok([301,308].includes(r.status));assert.ok(r.headers.get('location')?.endsWith('/benchmarks'));});
await check('search JSON',async()=>{const r=await get('/api/search?q=llama&type=model');assert.equal(r.status,200);const j=await r.json();assert.ok(Array.isArray(j.items));assert.ok(j.items.every(i=>i.type==='model'));});
await check('search method guard',async()=>{assert.equal((await get('/api/search',{method:'POST'})).status,405)});
await check('leaderboard JSON',async()=>{const r=await get('/api/leaderboards');assert.equal(r.status,200);assert.ok(Array.isArray((await r.json()).models));});
process.exitCode=failures?1:0;
