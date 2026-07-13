#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd(); const failures=[];
const enabled=/^(1|true|yes|on)$/i.test(String(process.env.VITE_ADSENSE_LIVE_ENABLED||'').trim());
const appEnv=String(process.env.VITE_APP_ENV||'').trim().toLowerCase();
const publisherId=String(process.env.VITE_ADSENSE_PUBLISHER_ID||'').trim();
const slotKeys=['VITE_ADSENSE_SLOT_DASHBOARD_MAIN','VITE_ADSENSE_SLOT_HISTORY_MAIN','VITE_ADSENSE_SLOT_INSIGHTS_MAIN','VITE_ADSENSE_SLOT_QUICK_LOG_AFTER_STICKY','VITE_ADSENSE_SLOT_TEMPLATES_MAIN'];
const assert=(c,m)=>{if(!c)failures.push(m)}; const read=(f)=>fs.readFileSync(path.join(root,f),'utf8');
const source=read('src/lib/config/adsConfig.js'); const adSlot=read('src/components/ads/AdSlot.jsx'); const adsTxt=read('public/ads.txt');
assert(!source.includes("readEnvValue(ADSENSE_PUBLISHER_ID_ENV_KEY, 'ca-pub-"),'Publisher ID must not have a source fallback.');
assert(adSlot.includes('hasMarketingConsent'),'AdSlot must gate live rendering on marketing consent.');
assert(adSlot.includes('adFreeGate.pending'),'AdSlot must wait for premium entitlement restoration.');
assert(adSlot.includes('shouldRenderAdPlacementForViewer'),'AdSlot must enforce the premium ad-free gate before rendering.');
assert(source.includes("allowedLiveHostnames: ['fitmacros.app', 'www.fitmacros.app']"),'Live AdSense host allowlist must remain production-only.');
if(enabled){ assert(appEnv==='production','Live AdSense may only be enabled when VITE_APP_ENV=production.'); assert(/^ca-pub-\d{16}$/.test(publisherId),'VITE_ADSENSE_PUBLISHER_ID must be valid.'); for(const key of slotKeys)assert(/^\d{6,20}$/.test(String(process.env[key]||'').trim()),`${key} must be explicit when live ads are enabled.`); if(/^ca-pub-\d{16}$/.test(publisherId))assert(adsTxt.includes(publisherId.replace('ca-','')),'public/ads.txt must match VITE_ADSENSE_PUBLISHER_ID.'); }
if(failures.length){console.error('AdSense release configuration validation failed:'); failures.forEach(x=>console.error(`- ${x}`)); process.exit(1);} console.log(enabled?'AdSense live release configuration passed.':'AdSense release configuration passed with live ads disabled.');
