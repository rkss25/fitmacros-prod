'use strict';

const crypto = require('node:crypto');
const net = require('node:net');

function resolveIngressCallerIp(req = {}) {
  // Google Cloud Functions/Run ingress appends the peer and LB address to XFF.
  // Never accept the client-controlled leftmost XFF entry as authoritative.
  const hops = String(req.headers?.['x-forwarded-for'] || '')
    .split(',').map((part) => part.trim()).filter(Boolean);
  const observed = hops.length >= 2 ? hops[hops.length - 2] : '';
  if (net.isIP(observed)) return observed;
  const socketIp = String(req.socket?.remoteAddress || req.connection?.remoteAddress || '').trim();
  return net.isIP(socketIp) ? socketIp : 'unknown';
}

function ingressBudgetId(scope, identity = '') {
  return crypto.createHash('sha256')
    .update(String(scope || '') + '|' + String(identity || ''))
    .digest('hex');
}

function getIngressBudgetDecision(budget, stored = {}, nowMs = Date.now()) {
  const windowMs = Number(budget.windowMs);
  const limit = Number(budget.limit);
  if (!Number.isSafeInteger(windowMs) || windowMs < 500 || !Number.isSafeInteger(limit) || limit < 1) {
    throw new Error('Invalid public ingress budget configuration.');
  }

  if (budget.mode === 'cooldown') {
    const lastAt = Number(stored.lastRequestAtMs || 0);
    if (lastAt > 0 && nowMs - lastAt < windowMs) {
      return { allowed: false, retryAfterMs: windowMs - (nowMs - lastAt) };
    }
    return { allowed: true, write: { lastRequestAtMs: nowMs } };
  }

  const oldStart = Number(stored.windowStartedAtMs || 0);
  const sameWindow = oldStart > 0 && nowMs - oldStart < windowMs;
  const count = sameWindow ? Math.max(0, Number(stored.count || 0)) : 0;
  if (count >= limit) {
    return { allowed: false, retryAfterMs: Math.max(1, windowMs - (nowMs - oldStart)) };
  }
  return { allowed: true, write: { windowStartedAtMs: sameWindow ? oldStart : nowMs, count: count + 1 } };
}

function selectObservabilityBudgetShard(identity = '', count = 16) {
  const digest = crypto.createHash('sha256').update(String(identity || 'unknown')).digest();
  return digest.readUInt32BE(0) % count;
}

function isValidObservabilityEnvelope(body, maxBytes = 24 * 1024) {
  if (!body || Array.isArray(body) || typeof body !== 'object') return false;
  if (typeof body.type !== 'string' || body.type.length < 1 || body.type.length > 64) return false;
  if (body.payload != null && (typeof body.payload !== 'object' || Array.isArray(body.payload))) return false;
  if (body.context != null && (typeof body.context !== 'object' || Array.isArray(body.context))) return false;
  try {
    return Buffer.byteLength(JSON.stringify(body), 'utf8') <= maxBytes;
  } catch {
    return false;
  }
}

module.exports = {
  getIngressBudgetDecision,
  ingressBudgetId,
  isValidObservabilityEnvelope,
  resolveIngressCallerIp,
  selectObservabilityBudgetShard,
};
