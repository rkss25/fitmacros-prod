#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const failures=[];
const read=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const exists=(p)=>fs.existsSync(path.join(root,p));
const assert=(condition,message)=>{if(!condition) failures.push(message);};

for(const file of [
  'docs/dev-rule/engineering-constitution.md',
  'docs/dev-rule/development-workflows.md',
  '.agents/skills/github-direct-main-delivery/SKILL.md',
  '.agents/skills/github-connected-local-delivery/SKILL.md',
  '.agents/skills/fitmacros-incremental-delivery/SKILL.md'
]) assert(exists(file),`Missing governance file: ${file}`);

if(!failures.length){
  const constitution=read('docs/dev-rule/engineering-constitution.md');
  for(const token of ['React Native first','desktop web','mobile web / installed PWA','iOS','Android','**Search**','**Identify the canonical owner**','**Extend or compose**','Audit duplication semantically','one canonical owner','shared skeleton','UI consumes product/domain semantics','platform capability boundaries','exactly **two normal development workflows**','Workflow A — ChatGPT Direct GitHub','Workflow B — Codex Local GitHub-Connected Repo']){
    assert(constitution.includes(token),`Engineering constitution missing: ${token}`);
  }

  const workflows=read('docs/dev-rule/development-workflows.md');
  assert((workflows.match(/^## Workflow A — ChatGPT Direct GitHub$/gm)||[]).length===1,'Workflow A must be defined exactly once.');
  assert((workflows.match(/^## Workflow B — Codex Local GitHub-Connected Repo$/gm)||[]).length===1,'Workflow B must be defined exactly once.');
  for(const forbidden of ['## Workflow 1','## Workflow 2','## Workflow 3','Online Repo','Local Mac','Direct Local Agent']) assert(!workflows.includes(forbidden),`Retired workflow remains: ${forbidden}`);

  for(const file of ['AGENTS.md','README.md','docs/dev-rule/development-session-rules.md','docs/architecture/repository-structure.md','docs/release/release-workflow.md','docs/release/prelaunch-checklist.md','.agents/skills/fitmacros-incremental-delivery/SKILL.md']){
    const source=read(file);
    for(const phrase of ['Native work remains deferred','Native work is deferred','Native development is deferred','Native development is intentionally deferred','frozen code baseline']) assert(!source.includes(phrase),`${file} retains obsolete policy: ${phrase}`);
  }

  const direct=read('.agents/skills/github-direct-main-delivery/SKILL.md');
  for(const token of ['# Workflow A — ChatGPT Direct GitHub','never edit `main` incrementally','Re-read `main` immediately before publication','Fast-forward `main` exactly once']) assert(direct.includes(token),`Workflow A missing: ${token}`);

  const local=read('.agents/skills/github-connected-local-delivery/SKILL.md');
  for(const token of ['# Workflow B — Codex Local GitHub-Connected Repo','Preserve valid tracked and untracked local work','Never use `git reset --hard`','Do not automatically discard, stash, rebase, merge, or overwrite user work','Recheck GitHub before push','normal non-force push']) assert(local.includes(token),`Workflow B missing: ${token}`);

  const pkg=JSON.parse(read('package.json'));
  assert(pkg.scripts?.['development:governance:validate']==='node ./scripts/validate-development-governance.mjs','Missing development:governance:validate.');
  assert(String(pkg.scripts?.validate||'').includes('development:governance:validate'),'validate must include governance validation.');
  assert(String(pkg.scripts?.['release:validate']||'').includes('development:governance:validate'),'release:validate must include governance validation.');
  for(const retiredScript of ['repo:zip-local','stackblitz:sync-status','stackblitz:hard-sync']){
    assert(!Object.prototype.hasOwnProperty.call(pkg.scripts||{},retiredScript),`Retired legacy delivery script must stay removed from package.json: ${retiredScript}`);
  }
  for(const retiredFile of ['scripts/package-local-repo-zip.sh','scripts/stackblitz-sync-status.mjs','scripts/stackblitz-hard-sync.mjs']){
    assert(!exists(retiredFile),`Retired legacy delivery helper must stay removed: ${retiredFile}`);
  }

  const deliverySkill=read('.agents/skills/fitmacros-repository-delivery/SKILL.md');
  assert(deliverySkill.includes('Repository-local StackBlitz synchronization and ZIP-packaging helper scripts are retired'),'Exceptional repository-delivery guidance must record retired local helper ownership.');
  for(const stale of ['may remain until later dependency/deadness review','Current helpers may remain until their later dependency/deadness review']){
    assert(!constitution.includes(stale) && !workflows.includes(stale) && !deliverySkill.includes(stale),`Stale pre-M5 helper language remains: ${stale}`);
  }
}

if(failures.length){
  console.error('Development governance validation failed:');
  failures.forEach((failure)=>console.error(`- ${failure}`));
  process.exit(1);
}
console.log('Development governance validation passed.');
