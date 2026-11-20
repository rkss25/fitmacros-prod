#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const excluded = new Set(['.git','node_modules','dist','coverage','.expo','.firebase','.vite','.metro-cache','ios','android']);
const signatures = [
  ['private-key PEM', /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/],
  ['GitHub access token', /(?:^|[^\w])(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,})/],
  ['OpenAI secret key', /(?:^|[^\w])sk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{28,}/],
  ['Stripe secret key', /(?:^|[^\w])sk_(?:live|test)_[A-Za-z0-9]{20,}/],
  ['Paddle server API key', /(?:^|[^\w])pdl_(?:live|sdbx)_apikey_[A-Za-z0-9_-]{16,}/],
  ['Resend API key', /(?:^|[^\w])re_[A-Za-z0-9_]{24,}/],
  ['Slack token', /(?:^|[^\w])xox[baprs]-[A-Za-z0-9-]{20,}/],
  ['webhook signing secret', /(?:^|[^\w])whsec_[A-Za-z0-9]{20,}/],
];
const privateName = /(?:SECRET|PRIVATE_KEY|PASSWORD|SERVICE_ACCOUNT|WEBHOOK_SECRET|API_SECRET|ADMIN_TOKEN|ACCESS_TOKEN|REFRESH_TOKEN)/i;
const publicName = /\b(?:EXPO_PUBLIC_|VITE_)[A-Z0-9_]+\b/g;
const envName = /^\.env(?:\..+)?$/;

export function isForbiddenTrackedPath(file) {
  const normalized = file.replaceAll('\\','/');
  const name = path.posix.basename(normalized);
  if (envName.test(name) && name !== '.env.example') return true;
  return /(?:^|\/)(?:credentials\.json|[^/]*service[-_]?account[^/]*\.json)$/i.test(normalized)
    || /\.(?:pem|p8|p12|jks|keystore|mobileprovision)$/i.test(normalized);
}
export function scanContent(content, sensitiveValues = []) {
  const findings = [];
  for (const [name, regex] of signatures) if (regex.test(content)) findings.push(name);
  for (const key of content.match(publicName) || []) {
    if (privateName.test(key)) {
      findings.push('private credential name in client-public environment');
      break;
    }
  }
  if (sensitiveValues.some(value => value.length >= 16 && content.includes(value))) findings.push('known private environment value embedded in output');
  return findings;
}
// Scan all tracked and exported extensions, including PNG/WASM and unknown
// binary formats. Use bounded streaming buffers so large assets do not need
// to be loaded entirely into memory. Retain a tail for signatures across chunks.
export function scanFileContent(filePath, sensitive = []) {
  const fd = fs.openSync(filePath, 'r');
  const findings = new Set();
  const buffer = Buffer.alloc(64 * 1024);
  let remaining = '';
  let remainingUtf16 = '';
  try {
    let read;
    while ((read = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) {
      const part = buffer.subarray(0, read);
      const text = remaining + part.toString('latin1');
      scanContent(text, sensitive).forEach(issue => findings.add(issue));
      remaining = text.slice(-4096);
      // UTF-16LE encoded token strings may be embedded in binary resources.
      const utf16 = remainingUtf16 + part.toString('utf16le');
      scanContent(utf16, sensitive).forEach(issue => findings.add(issue));
      remainingUtf16 = utf16.slice(-4096);
    }
  } finally {
    fs.closeSync(fd);
  }
  return Array.from(findings);
}

function sourceFiles() {
  const tracked = spawnSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'});
  if (tracked.status === 0) return { tracked:true, files:tracked.stdout.split('\0').filter(Boolean) };
  return { tracked:false, files:walk(root) };
}
function walk(directory, prefix='') {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory,{withFileTypes:true}).flatMap(item => {
    const relative = path.posix.join(prefix,item.name);
    if (item.isDirectory()) return excluded.has(item.name) ? [] : walk(path.join(directory,item.name),relative);
    return item.isFile() ? [relative] : [];
  });
}
function sensitiveValues() {
  const values=[];
  for (const rel of ['.env','.env.development','.env.local','functions/.env','functions/.env.local']) {
    const file=path.join(root,rel);
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file,'utf8').split(/\r?\n/)) {
      const match=line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=\s*(.*)$/);
      if (match && privateName.test(match[1])) values.push(match[2].trim().replace(/^(['"])(.*)\1$/,'$2'));
    }
  }
  for (const [key,value] of Object.entries(process.env)) if (privateName.test(key) && typeof value==='string') values.push(value);
  return values.filter(value=>value.length>=16);
}
export function checkSecretExposure({source=false,bundle=false}={}) {
  const issues=[], secrets=sensitiveValues();
  function check(file,scope) {
    const absolute=path.join(root,file);
    if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) return;
    if (scope==='bundle' && isForbiddenTrackedPath(file)) issues.push(file+': forbidden configuration or credential file in export');
    // Extension allowlists are advisory only: credential bytes can live in assets.
    for (const issue of scanFileContent(absolute,secrets)) issues.push(file+': '+issue);
  }
  if (source) {
    const {tracked,files}=sourceFiles();
    for (const file of files) {
      if (tracked && isForbiddenTrackedPath(file)) issues.push(file+': private environment or credential file tracked by Git');
      if (file.split('/').some(segment=>excluded.has(segment))) continue;
      if (!tracked && envName.test(path.posix.basename(file)) && !file.endsWith('.env.example')) continue;
      check(file,'source');
    }
  }
  if (bundle) {
    if (!fs.existsSync(path.join(root,'dist'))) issues.push('dist/: exported web build missing');
    else for (const file of walk(path.join(root,'dist'),'dist')) check(file,'bundle');
  }
  return issues;
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const args=process.argv.slice(2);
  if (args.some(arg=>arg!=='--source'&&arg!=='--bundle')) {console.error('Usage: check-secret-exposure.mjs [--source] [--bundle]');process.exit(2);}
  const findings=checkSecretExposure({source:args.includes('--source')||args.length===0,bundle:args.includes('--bundle')});
  if (findings.length) {
    console.error('Secret exposure guard failed; values are not printed:');
    findings.forEach(item=>console.error('- '+item));
    process.exit(1);
  }
  console.log('Secret exposure guard passed.');
}
