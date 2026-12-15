import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_ADMIN_ID = process.env.ADMIN_EMAIL || 'admin@mysuru.gov.in';
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, expectedHex] = String(storedHash).split(':');
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function signPayload(payloadObj) {
  const encoded = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedToken(token) {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of String(cookieHeader).split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      out[key] = decodeURIComponent(val);
    }
  }
  return out;
}

/**
 * Manages registered Commuter Users (with contact details), Admin login, and signed sessions.
 */
export function createAuthStore({ storageFile } = {}) {
  let users = [];

  if (storageFile && fs.existsSync(storageFile)) {
    try {
      const raw = JSON.parse(fs.readFileSync(storageFile, 'utf8'));
      if (Array.isArray(raw)) users = raw;
    } catch {
      users = [];
    }
  }

  function persist() {
    if (!storageFile) return;
    try {
      fs.mkdirSync(path.dirname(storageFile), { recursive: true });
      fs.writeFileSync(storageFile, JSON.stringify(users, null, 2));
    } catch {
      // Ignore write failures in read-only containers (e.g., K8s readOnlyRootFilesystem)
    }
  }

  function sanitizeUser(u) {
    return {
      id: u.id,
      name: u.name,
      phone: u.phone,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    };
  }

  function registerUser({ name, phone, email, password }) {
    const cleanName = String(name || '').trim();
    const cleanPhone = String(phone || '').replace(/\s+/g, '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (cleanName.length < 2) {
      return { error: 'Full name is required (at least 2 characters).', status: 400 };
    }
    if (!/^[+\d][\d-]{7,15}$/.test(cleanPhone)) {
      return { error: 'Valid contact phone number is required (e.g., 9876543210).', status: 400 };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { error: 'Valid email address is required.', status: 400 };
    }
    if (rawPassword.length < 6) {
      return { error: 'Password must be at least 6 characters.', status: 400 };
    }
    if (cleanEmail === DEFAULT_ADMIN_ID.toLowerCase()) {
      return { error: 'This email is reserved for Admin.', status: 409 };
    }

    const exists = users.some(
      (u) => u.email === cleanEmail || u.phone === cleanPhone
    );
    if (exists) {
      return { error: 'An account with this email or phone number already exists.', status: 409 };
    }

    const userRecord = {
      id: `USR-${1001 + users.length}`,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      role: 'user',
      passwordHash: hashPassword(rawPassword),
      createdAt: new Date().toISOString(),
    };

    users.push(userRecord);
    persist();

    const publicUser = sanitizeUser(userRecord);
    const token = createSessionToken(publicUser);
    return { user: publicUser, token, redirectTo: '/' };
  }

  function login({ identifier, password }) {
    const cleanId = String(identifier || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (!cleanId || !rawPassword) {
      return { error: 'Login ID/email/phone and password are required.', status: 400 };
    }

    if (cleanId === 'admin' || cleanId === DEFAULT_ADMIN_ID.toLowerCase()) {
      if (rawPassword !== DEFAULT_ADMIN_PASSWORD) {
        return { error: 'Invalid Admin credentials.', status: 401 };
      }
      const adminUser = {
        id: 'ADMIN-01',
        name: 'Mysuru Traffic Admin',
        phone: '100 / Control Room',
        email: DEFAULT_ADMIN_ID,
        role: 'admin',
      };
      return {
        user: adminUser,
        token: createSessionToken(adminUser),
        redirectTo: '/admin',
      };
    }

    const normalizedPhone = cleanId.replace(/\s+/g, '');
    const match = users.find(
      (u) => u.email === cleanId || u.phone === normalizedPhone
    );

    if (!match || !verifyPassword(rawPassword, match.passwordHash)) {
      return { error: 'Invalid user credentials. Please check your email/phone or register first.', status: 401 };
    }

    const publicUser = sanitizeUser(match);
    return {
      user: publicUser,
      token: createSessionToken(publicUser),
      redirectTo: '/',
    };
  }

  function createSessionToken(user) {
    return signPayload({
      sub: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      exp: Date.now() + SESSION_TTL_MS,
    });
  }

  function authenticateRequest(req) {
    const cookies = parseCookies(req.headers.cookie || '');
    const authHeader = String(req.headers.authorization || '');
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const token = bearerToken || cookies.tp_session || '';
    const payload = verifySignedToken(token);
    if (!payload) return null;
    return {
      id: payload.sub,
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      role: payload.role,
    };
  }

  return {
    registerUser,
    login,
    authenticateRequest,
    getUserCount: () => users.length,
  };
}
