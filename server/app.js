import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import QRCode from 'qrcode';
import { createAuthStore } from './authStore.js';
import {
  HOURLY_TREND_BASELINE,
  advanceSimulationTick,
  clearEmergencyPath,
  computeBestRoute,
  computeTelemetry,
  confirmIncident,
  createEmergencyPath,
  createIncident,
  createInitialState,
  formatPrometheusMetrics,
  rebalanceAllSignals,
  toggleAutopilot,
  toggleGreenWave,
  triggerRushHour,
  updateIncidentStatus,
} from '../shared/trafficEngine.js';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const MAX_BODY_BYTES = 64 * 1024;

function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  applySecurityHeaders(res);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function buildSessionCookie(token, maxAgeSec = 86400) {
  return `tp_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}`;
}

function getLanIpv4Addresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const [name, list] of Object.entries(interfaces)) {
    if (/vethernet|wsl|docker|hyper-v|vmware|virtualbox|loopback/i.test(name)) {
      continue;
    }
    for (const iface of list || []) {
      if (iface.family === 'IPv4' && !iface.internal && !iface.address.startsWith('169.254.')) {
        addresses.push({ interface: name, address: iface.address });
      }
    }
  }
  addresses.sort((a, b) => {
    const aWifi = /wi-fi|wlan|wireless/i.test(a.interface) ? 0 : 1;
    const bWifi = /wi-fi|wlan|wireless/i.test(b.interface) ? 0 : 1;
    return aWifi - bWifi;
  });
  return addresses;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Creates the Traffic Pulse HTTP server, auth store, and state controller.
 */
export function createTrafficPulseServer({ distDir, authStorageFile, enableSimulationLoop = true } = {}) {
  let state = createInitialState();
  const auth = createAuthStore({ storageFile: authStorageFile });
  const startedAt = Date.now();
  const httpStats = { totalRequests: 0, errorCount: 0 };

  let simTimer = null;
  if (enableSimulationLoop) {
    simTimer = setInterval(() => {
      state = advanceSimulationTick(state);
    }, 3000);
    simTimer.unref();
  }

  const resolvedDistDir = distDir ? path.resolve(distDir) : null;

  function requireAuth(req, res, requiredRole = null) {
    const user = auth.authenticateRequest(req);
    if (!user) {
      sendJson(res, 401, { error: 'Authentication required. Please sign in.' });
      return null;
    }
    if (requiredRole && user.role !== requiredRole) {
      sendJson(res, 403, { error: 'Admin privileges required for this action.' });
      return null;
    }
    return user;
  }

  const server = http.createServer(async (req, res) => {
    httpStats.totalRequests += 1;

    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const pathname = url.pathname;

      if (req.method === 'GET' && pathname === '/api/health') {
        const telemetry = computeTelemetry(state);
        return sendJson(res, 200, {
          status: 'ok',
          service: 'traffic-pulse',
          version: process.env.APP_VERSION || '1.0.0',
          uptimeSec: Math.round((Date.now() - startedAt) / 1000),
          pulseScore: telemetry.pulseScore,
          activeIncidents: telemetry.activeIncidentsCount,
          registeredUsers: auth.getUserCount(),
          timestamp: new Date().toISOString(),
        });
      }

      if (req.method === 'GET' && pathname === '/api/network-info') {
        const lanIps = getLanIpv4Addresses();
        const hostHeader = String(req.headers.host || 'localhost:3010');
        const port = hostHeader.includes(':') ? hostHeader.split(':')[1] : String(process.env.PORT || 3010);
        const preferredIp = lanIps[0]?.address || '127.0.0.1';
        const defaultUrl = `http://${preferredIp}:${port}`;
        const requestedUrl = url.searchParams.get('url') || defaultUrl;
        const qrDataUrl = await QRCode.toDataURL(requestedUrl, {
          width: 320,
          margin: 2,
          color: { dark: '#070b10', light: '#ffffff' },
        });
        return sendJson(res, 200, {
          lanIps,
          defaultUrl,
          qrTargetUrl: requestedUrl,
          qrDataUrl,
        });
      }

      if (req.method === 'GET' && pathname === '/metrics') {
        applySecurityHeaders(res);
        res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' });
        res.end(formatPrometheusMetrics(state, httpStats));
        return;
      }

      // Auth Routes
      if (req.method === 'POST' && pathname === '/api/auth/register') {
        const body = await readJsonBody(req);
        const result = auth.registerUser(body);
        if (result.error) {
          return sendJson(res, result.status, { error: result.error });
        }
        return sendJson(
          res,
          201,
          { user: result.user, token: result.token, redirectTo: result.redirectTo },
          { 'Set-Cookie': buildSessionCookie(result.token) }
        );
      }

      if (req.method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJsonBody(req);
        const result = auth.login(body);
        if (result.error) {
          return sendJson(res, result.status, { error: result.error });
        }
        return sendJson(
          res,
          200,
          { user: result.user, token: result.token, redirectTo: result.redirectTo },
          { 'Set-Cookie': buildSessionCookie(result.token) }
        );
      }

      if (req.method === 'POST' && pathname === '/api/auth/logout') {
        return sendJson(
          res,
          200,
          { ok: true },
          { 'Set-Cookie': buildSessionCookie('', 0) }
        );
      }

      if (req.method === 'GET' && pathname === '/api/auth/me') {
        const user = auth.authenticateRequest(req);
        if (!user) {
          return sendJson(res, 401, { error: 'Not authenticated.' });
        }
        return sendJson(res, 200, { user });
      }

      if (req.method === 'GET' && pathname === '/api/state') {
        return sendJson(res, 200, {
          ...state,
          telemetry: computeTelemetry(state),
          hourlyTrend: HOURLY_TREND_BASELINE,
        });
      }

      if (req.method === 'GET' && pathname === '/api/incidents') {
        return sendJson(res, 200, { incidents: state.incidents });
      }

      if (req.method === 'POST' && pathname === '/api/incidents') {
        const user = requireAuth(req, res);
        if (!user) return;
        const body = await readJsonBody(req);
        if (!body.corridorId || !body.type) {
          return sendJson(res, 400, { error: 'Fields "type" and "corridorId" are required.' });
        }
        const reportedBy =
          user.role === 'user'
            ? `${user.name} (${user.phone})`
            : body.reportedBy || `${user.name}`;
        const created = createIncident(state, { ...body, reportedBy });
        state = created.state;
        return sendJson(res, 201, {
          incident: created.incident,
          telemetry: computeTelemetry(state),
          state,
        });
      }

      const incidentMatch = pathname.match(/^\/api\/incidents\/([A-Za-z0-9-]+)$/);
      if (req.method === 'PATCH' && incidentMatch) {
        if (!requireAuth(req, res, 'admin')) return;
        const body = await readJsonBody(req);
        if (!['active', 'dispatched', 'resolved'].includes(body.status)) {
          return sendJson(res, 400, { error: 'Invalid status value.' });
        }
        state = updateIncidentStatus(state, incidentMatch[1], body.status);
        return sendJson(res, 200, {
          state,
          telemetry: computeTelemetry(state),
        });
      }

      const confirmMatch = pathname.match(/^\/api\/incidents\/([A-Za-z0-9-]+)\/confirm$/);
      if (req.method === 'POST' && confirmMatch) {
        if (!requireAuth(req, res)) return;
        state = confirmIncident(state, confirmMatch[1]);
        return sendJson(res, 200, {
          state,
          telemetry: computeTelemetry(state),
        });
      }

      if (req.method === 'POST' && pathname === '/api/signals/rebalance') {
        if (!requireAuth(req, res, 'admin')) return;
        state = rebalanceAllSignals(state);
        return sendJson(res, 200, {
          state,
          telemetry: computeTelemetry(state),
        });
      }

      if (req.method === 'POST' && pathname === '/api/autopilot/toggle') {
        if (!requireAuth(req, res, 'admin')) return;
        const body = await readJsonBody(req);
        state = toggleAutopilot(state, typeof body.enabled === 'boolean' ? body.enabled : undefined);
        return sendJson(res, 200, {
          state,
          telemetry: computeTelemetry(state),
        });
      }

      if (req.method === 'POST' && pathname === '/api/simulate/rush-hour') {
        if (!requireAuth(req, res, 'admin')) return;
        state = triggerRushHour(state);
        return sendJson(res, 200, {
          state,
          telemetry: computeTelemetry(state),
        });
      }

      if (req.method === 'POST' && pathname === '/api/simulate/reset') {
        if (!requireAuth(req, res, 'admin')) return;
        state = createInitialState();
        return sendJson(res, 200, {
          state,
          telemetry: computeTelemetry(state),
        });
      }

      const greenWaveMatch = pathname.match(/^\/api\/corridors\/([A-Za-z0-9-]+)\/green-wave$/);
      if (req.method === 'POST' && greenWaveMatch) {
        if (!requireAuth(req, res, 'admin')) return;
        state = toggleGreenWave(state, greenWaveMatch[1]);
        return sendJson(res, 200, {
          state,
          telemetry: computeTelemetry(state),
        });
      }

      if (req.method === 'POST' && pathname === '/api/emergency-corridors') {
        if (!requireAuth(req, res, 'admin')) return;
        const body = await readJsonBody(req);
        const created = createEmergencyPath(state, body);
        if (!created) {
          return sendJson(res, 400, { error: 'Select distinct valid origin and destination junctions.' });
        }
        state = created.state;
        return sendJson(res, 201, {
          mission: created.mission,
          state,
          telemetry: computeTelemetry(state),
        });
      }

      const emergencyDeleteMatch = pathname.match(/^\/api\/emergency-corridors\/([A-Za-z0-9-]+)$/);
      if (req.method === 'DELETE' && emergencyDeleteMatch) {
        if (!requireAuth(req, res, 'admin')) return;
        state = clearEmergencyPath(state, emergencyDeleteMatch[1]);
        return sendJson(res, 200, {
          state,
          telemetry: computeTelemetry(state),
        });
      }

      if (req.method === 'GET' && pathname === '/api/route') {
        const from = url.searchParams.get('from');
        const to = url.searchParams.get('to');
        const route = computeBestRoute(state, from, to);
        if (!route) {
          return sendJson(res, 400, { error: 'Select distinct valid origin and destination intersections.' });
        }
        return sendJson(res, 200, { route });
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: 'API endpoint not found.' });
      }

      // Serve built static frontend if distDir exists
      if (resolvedDistDir && fs.existsSync(resolvedDistDir)) {
        const routeAlias =
          pathname === '/' || pathname === '/user' || pathname === '/user.html'
            ? 'index.html'
            : pathname === '/admin' || pathname === '/admin.html'
            ? 'admin.html'
            : pathname.replace(/^\/+/, '');
        const safeRelPath = path.normalize(routeAlias);
        let filePath = path.resolve(resolvedDistDir, safeRelPath);

        if (!filePath.startsWith(resolvedDistDir)) {
          return sendJson(res, 403, { error: 'Forbidden' });
        }

        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          filePath = path.join(resolvedDistDir, 'index.html');
        }

        if (fs.existsSync(filePath)) {
          const ext = path.extname(filePath).toLowerCase();
          applySecurityHeaders(res);
          res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
          fs.createReadStream(filePath).pipe(res);
          return;
        }
      }

      return sendJson(res, 200, {
        service: 'traffic-pulse-api',
        message: 'Frontend bundle not built yet. Run `npm run build` or start Vite dev server (`npm run dev`).',
      });
    } catch (error) {
      if (error.message === 'INVALID_JSON') {
        return sendJson(res, 400, { error: 'Invalid JSON request body.' });
      }
      if (error.message === 'PAYLOAD_TOO_LARGE') {
        return sendJson(res, 413, { error: 'Request payload exceeds 64KB limit.' });
      }
      httpStats.errorCount += 1;
      return sendJson(res, 500, { error: 'Internal server error.' });
    }
  });

  return {
    server,
    getState: () => state,
    stop: () => {
      if (simTimer) clearInterval(simTimer);
    },
  };
}
