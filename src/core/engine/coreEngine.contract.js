// coreEngine.contract.js
// Purpose: Stabilize and flatten engine output into a safe public contract

export function buildCoreEngineContract(output = {}) {
  if (!output || typeof output !== 'object') {
    return getEmptyContract();
  }

  return {
    targets: extractTargets(output),
    progress: extractProgress(output),
    adherence: extractAdherence(output),
    guidance: extractGuidance(output),
    insights: extractInsights(output),
    status: extractStatus(output),
  };
}

function getEmptyContract() {
  return {
    targets: {},
    progress: {},
    adherence: {},
    guidance: {},
    insights: [],
    status: {},
  };
}

// --- Extractors (SAFE, NON-BREAKING) ---

function extractTargets(output) {
  return output?.targets || {};
}

function extractProgress(output) {
  return output?.progress || {};
}

function extractAdherence(output) {
  return output?.behavior || {};
}

function extractGuidance(output) {
  return output?.presentation?.guidance || {};
}

function extractInsights(output) {
  return output?.presentation?.smartInsights || [];
}

function extractStatus(output) {
  return output?.status || {};
}
