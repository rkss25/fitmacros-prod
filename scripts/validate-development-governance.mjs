#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const failures=[];
const read=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const exists=(p)=>fs.existsSync(path.join(root,p));
const assert=(condition,message)=>{if(!condition) failures.push(message);};

for(const file of [
  'AGENTS.md',
  'docs/dev-rule/engineering-constitution.md',
  'docs/dev-rule/development-workflows.md',
  'docs/dev-rule/development-session-rules.md',
  '.agents/skills/fitmacros-development-alignment/SKILL.md',
  '.agents/skills/fitmacros-session-handoff/SKILL.md',
  '.agents/skills/fitmacros-application-engineering/SKILL.md',
  '.agents/skills/fitmacros-architecture-quality/SKILL.md',
  '.agents/skills/fitmacros-engineering-orchestration/SKILL.md',
  '.agents/skills/github-direct-main-delivery/SKILL.md',
  '.agents/skills/github-connected-local-delivery/SKILL.md',
  '.agents/skills/fitmacros-incremental-delivery/SKILL.md',
  '.agents/skills/fitmacros-repository-delivery/SKILL.md'
]) assert(exists(file),`Missing governance file: ${file}`);

if(!failures.length){
  const constitution=read('docs/dev-rule/engineering-constitution.md');
  for(const token of ['React Native first','desktop web','mobile web / installed PWA','iOS','Android','**Search**','**Identify the canonical owner**','**Extend or compose**','Audit duplication semantically','one canonical owner','shared skeleton','UI consumes product/domain semantics','platform capability boundaries','Canonical ownership is responsibility-based, never screen-based','Shared means consumed','Modernization Preview owns its implementation locally','Handoff is context, not source authority','Evidence classes stay separate','src/modernization-preview/**','src/modernization-preview/platform/**','src/modernization-preview/interaction/**','fitmacros-development-alignment/SKILL.md','fitmacros-session-handoff/SKILL.md','exactly **two normal development workflows**','Workflow A — ChatGPT Direct GitHub','Workflow B — Codex Local GitHub-Connected Repo']){
    assert(constitution.includes(token),`Engineering constitution missing: ${token}`);
  }

  const agents=read('AGENTS.md');
  for(const token of ['Mandatory governance order','fitmacros-development-alignment/SKILL.md','Skill router','fitmacros-incremental-delivery','fitmacros-application-engineering','fitmacros-architecture-quality','fitmacros-engineering-orchestration','github-direct-main-delivery','github-connected-local-delivery','fitmacros-session-handoff','fitmacros-repository-delivery','Search before creating and declare the canonical owner before coding','Reusable ownership is responsibility-based, never screen-based','src/modernization-preview/platform/**','src/modernization-preview/interaction/**','The repository and constitution are authority. Handoff text and prior-chat memory provide context only.']){
    assert(agents.includes(token),'AGENTS.md missing governance routing: '+token);
  }

  const alignment=read('.agents/skills/fitmacros-development-alignment/SKILL.md');
  for(const token of ['Mandatory ownership declaration','Search-before-create gate','Real shared ownership','Responsibility-based naming','React Native-first gate','Modernization Preview isolation gate','Evidence classification','STOP — duplicate ownership','STOP — fake sharing','STOP — Preview leakage','STOP — stale source','STOP — evidence inflation','Consumers inspected','Migration obligation','src/modernization-preview/**','production implementation merely because it is convenient']){
    assert(alignment.includes(token),'Development-alignment skill missing: '+token);
  }

  const handoff=read('.agents/skills/fitmacros-session-handoff/SKILL.md');
  for(const token of ['normal session-to-session continuity','A handoff is verified context, not source-of-truth authority','Reconcile concurrent/newer work','Completed implementation','Pending implementation','Pending validation/evidence','Deferred by user','Known issue','MANDATORY SKILLS TO READ','CURRENT ARCHITECTURE / REALIGNMENT','DO-NOT-REGRESS RULES','EXACT NEXT AUTHORIZED ACTION','FIRST ACTIONS FOR THE NEXT AGENT','Do not start coding from this prompt alone','Verify live repository state first','Do not roll back newer valid work','Search before creating','Declare canonical ownership before implementation','Handoff verified against repository SHA']){
    assert(handoff.includes(token),'Session-handoff skill missing: '+token);
  }

  for(const file of [
    '.agents/skills/fitmacros-application-engineering/SKILL.md',
    '.agents/skills/fitmacros-architecture-quality/SKILL.md',
    '.agents/skills/fitmacros-engineering-orchestration/SKILL.md',
    '.agents/skills/fitmacros-incremental-delivery/SKILL.md',
    '.agents/skills/fitmacros-repository-delivery/SKILL.md',
    '.agents/skills/github-direct-main-delivery/SKILL.md',
    '.agents/skills/github-connected-local-delivery/SKILL.md',
    '.agents/skills/fitmacros-session-handoff/SKILL.md'
  ]){
    assert(read(file).includes('fitmacros-development-alignment'),file+' must require fitmacros-development-alignment.');
  }

  const application=read('.agents/skills/fitmacros-application-engineering/SKILL.md');
  for(const token of ['Reusable ownership is responsibility-based, not screen-based','Modernization Preview rule','src/modernization-preview/platform/**','src/modernization-preview/interaction/**','Do not import production','migrate the known equivalent consumers']){
    assert(application.includes(token),'Application-engineering skill missing realignment rule: '+token);
  }

  const architecture=read('.agents/skills/fitmacros-architecture-quality/SKILL.md');
  for(const token of ['Required realignment audit','duplicate semantic ownership under different names','screen-named owners','“shared” components that exist but relevant consumers do not actually use','Preview imports from production implementation roots','validators/docs that still enforce retired architecture']){
    assert(architecture.includes(token),'Architecture-quality skill missing audit rule: '+token);
  }

  const orchestration=read('.agents/skills/fitmacros-engineering-orchestration/SKILL.md');
  for(const token of ['Every worker must follow the same development-alignment rules as the lead','same reusable skeleton under different names','bypass Preview isolation','ownership declaration']){
    assert(orchestration.includes(token),'Engineering-orchestration skill missing alignment rule: '+token);
  }

  const incremental=read('.agents/skills/fitmacros-incremental-delivery/SKILL.md');
  for(const token of ['development-alignment skill determines the allowed architecture','ownership declaration','migrate the relevant equivalent consumers','Modernization Preview remains isolated from production implementation','Preview-local platform/interaction owners']){
    assert(incremental.includes(token),'Incremental-delivery skill missing alignment rule: '+token);
  }

  const workflows=read('docs/dev-rule/development-workflows.md');
  assert((workflows.match(/^## Workflow A — ChatGPT Direct GitHub$/gm)||[]).length===1,'Workflow A must be defined exactly once.');
  assert((workflows.match(/^## Workflow B — Codex Local GitHub-Connected Repo$/gm)||[]).length===1,'Workflow B must be defined exactly once.');
  for(const forbidden of ['## Workflow 1','## Workflow 2','## Workflow 3','Online Repo','Local Mac','Direct Local Agent']) assert(!workflows.includes(forbidden),`Retired workflow remains: ${forbidden}`);
  for(const token of ['Session handoff is not a development workflow','fitmacros-session-handoff/SKILL.md','Normal session handoff belongs to `fitmacros-session-handoff`']){
    assert(workflows.includes(token),'Development workflows missing handoff ownership: '+token);
  }

  const sessionRules=read('docs/dev-rule/development-session-rules.md');
  for(const token of ['Ownership declaration before implementation','Handoff prompts and prior-chat memory are context only','src/modernization-preview/platform/**','src/modernization-preview/interaction/**','fitmacros-session-handoff/SKILL.md','exact next authorized action']){
    assert(sessionRules.includes(token),'Development session rules missing realignment rule: '+token);
  }

  for(const file of ['AGENTS.md','README.md','docs/dev-rule/development-session-rules.md','docs/architecture/repository-structure.md','docs/release/release-workflow.md','docs/release/prelaunch-checklist.md','.agents/skills/fitmacros-incremental-delivery/SKILL.md']){
    const source=read(file);
    for(const phrase of ['Native work remains deferred','Native work is deferred','Native development is deferred','Native development is intentionally deferred','frozen code baseline']) assert(!source.includes(phrase),`${file} retains obsolete policy: ${phrase}`);
  }

  const direct=read('.agents/skills/github-direct-main-delivery/SKILL.md');
  for(const token of ['# Workflow A — ChatGPT Direct GitHub','never edit `main` incrementally','development-alignment ownership declaration','Re-read `main` immediately before publication','Fast-forward `main` exactly once','preserve newer valid work']) assert(direct.includes(token),`Workflow A missing: ${token}`);

  const local=read('.agents/skills/github-connected-local-delivery/SKILL.md');
  for(const token of ['# Workflow B — Local GitHub-Connected Repo','Preserve valid tracked and untracked local work','Never use `git reset --hard`','Do not automatically discard, stash, rebase, merge, or overwrite user work','development-alignment ownership declaration','Recheck GitHub before push','normal non-force push']) assert(local.includes(token),`Workflow B missing: ${token}`);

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
  for(const token of ['does **not** own normal session-to-session handoff','../fitmacros-session-handoff/SKILL.md','Repository-local StackBlitz synchronization and ZIP-packaging helper scripts are retired']){
    assert(deliverySkill.includes(token),'Repository-delivery skill missing narrowed ownership: '+token);
  }
  assert(!deliverySkill.includes('packaging, recovery, cleanup, or handoff'),'Repository-delivery skill must not retain normal handoff as an owned delivery mode.');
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
