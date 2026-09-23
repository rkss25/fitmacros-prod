import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {JSDOM} from 'jsdom';
import {seoRouteManifest} from '../src/web/seo/routeManifest.js';
import {buildStructuredDataForRoute} from '../src/lib/seo/structuredData.js';

const routes=seoRouteManifest.filter(route=>route.kind==='public'&&route.path!=='/login');
assert.equal(routes.length,33);
for(const route of routes){
 const candidates=route.path==='/'?['dist/index.html']:[path.join('dist',route.path.slice(1)+'.html'),path.join('dist',route.path.slice(1),'index.html')];
 const file=candidates.find(candidate=>fs.existsSync(candidate));
 assert.ok(file,`${route.path}: exported HTML exists`);
 const document=new JSDOM(fs.readFileSync(file,'utf8')).window.document;
 assert.equal(document.querySelectorAll('h1').length,1,`${route.path}: one H1`);
 assert.equal(document.title,route.title,`${route.path}: title`);
 assert.equal(document.querySelector('link[rel="canonical"]')?.href,route.canonicalUrl,`${route.path}: canonical`);
 assert.equal(document.querySelector('meta[name="robots"]')?.content,route.robots,`${route.path}: indexing`);
 assert.ok(document.querySelector('.fm-public-design'),`${route.path}: approved public surface`);
 for(const image of document.querySelectorAll('img[src^="/"]'))assert.ok(fs.existsSync(path.join('dist',image.getAttribute('src'))),`${route.path}: image ${image.getAttribute('src')}`);
 const schema=buildStructuredDataForRoute(route);
 if(schema)assert.deepEqual(JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent),schema,`${route.path}: structured data`);
 assert.ok(!document.body.textContent.includes('This isolated design preview'),`${route.path}: no evaluation disclaimer`);
}
const login=new JSDOM(fs.readFileSync('dist/login.html','utf8')).window.document;
assert.ok(login.querySelector('.fm-public-chrome'),'login retains original shell');
assert.equal(login.querySelector('.fm-public-design'),null,'login is outside new design');
console.log('PASS: 33 static public exports, titles, canonicals, robots, structured data, local image files and preserved login shell.');
console.log('Static export checks are not browser, device, accessibility or visual-layout verification.');
