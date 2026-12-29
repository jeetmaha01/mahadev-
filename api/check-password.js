// Vercel Serverless Function — Password Verification
// Password is read from SITE_PASSWORD environment variable (set in Vercel Dashboard)
// Never exposed to the frontend.

import crypto from 'crypto';

// In-memory rate limit store (per Vercel function instance)
// Note: resets on cold start — acceptable for a private site
const attemptStore = new Map();

const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 5 * 60 * 1000;  // 5 minutes
const TOKEN_TTL_MS     = 10 * 60 * 1000;  // 10 minutes — must match client SESSION_DURATION
const STALE_ENTRY_MS   = 30 * 60 * 1000;  // clean entries older than 30 min

// Generate a signed session token (HMAC-SHA256)
// The token encodes an expiry timestamp + signature so it can't be forged
function generateToken(secret) {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = String(expiresAt);
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${signature}`;
}

// Verify a session token is valid and not expired
export function verifyToken(token, secret) {
  if (typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [payload, signature] = parts;
  const expiresAt = Number(payload);
  if (isNaN(expiresAt) || Date.now() > expiresAt) return false;

  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  // Timing-safe comparison to prevent timing attacks
  try {
    return crypto.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'));
  } catch {
    return false;
  }
}

// Clean stale entries inline (no setInterval — serverless functions are ephemeral)
function cleanupStaleEntries() {
  const now = Date.now();
  for (const [ip, record] of attemptStore) {
    // Clean entries whose block has expired AND (count is zero OR entry is older than 30 min)
    const blockExpired = record.blockedUntil < now;
    const isStale = (now - (record.lastAttempt || 0)) > STALE_ENTRY_MS;
    if (blockExpired && (record.count === 0 || isStale)) {
      attemptStore.delete(ip);
    }
  }
}

export default function handler(req, res) {
  // CORS — allow only same origin in production
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed.' });
  }

  // Inline cleanup on each request (cheap for small maps)
  cleanupStaleEntries();

  const ip =
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  const now = Date.now();
  const record = attemptStore.get(ip) || { count: 0, blockedUntil: 0, lastAttempt: 0 };

  // IP is currently blocked
  if (record.blockedUntil > now) {
    const remainingSecs = Math.ceil((record.blockedUntil - now) / 1000);
    return res.status(429).json({
      success: false,
      blocked: true,
      remainingSecs,
      message: `Too many attempts. Try again later.`,
    });
  }

  const { password } = req.body || {};

  if (typeof password !== 'string' || !password) {
    return res.status(400).json({ success: false, message: 'Password is required.' });
  }

  const correctPassword = process.env.SITE_PASSWORD;

  if (!correctPassword) {
    console.error('[check-password] SITE_PASSWORD env variable is not set.');
    return res.status(500).json({ success: false, message: 'Server configuration error.' });
  }

  // Use SITE_PASSWORD itself as the HMAC secret (simple, no extra env var needed)
  if (password === correctPassword) {
    attemptStore.delete(ip);
    const token = generateToken(correctPassword);
    return res.status(200).json({ success: true, token });
  }

  // Wrong password — increment attempt count
  record.count += 1;
  record.lastAttempt = now;

  if (record.count >= MAX_ATTEMPTS) {
    record.blockedUntil = now + BLOCK_DURATION_MS;
    record.count = 0;
    attemptStore.set(ip, record);
    const remainingSecs = Math.ceil(BLOCK_DURATION_MS / 1000);
    return res.status(429).json({
      success: false,
      blocked: true,
      remainingSecs,
      message: 'Too many attempts. Try again later.',
    });
  }

  attemptStore.set(ip, record);

  const attemptsLeft = MAX_ATTEMPTS - record.count;
  return res.status(401).json({
    success: false,
    blocked: false,
    message: `Incorrect password. ${attemptsLeft} attempt${attemptsLeft !== 1 ? 's' : ''} remaining.`,
  });
}
