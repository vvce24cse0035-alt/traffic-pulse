import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTrafficPulseServer } from '../server/app.js';

describe('Traffic Pulse HTTP API, Auth & Observability Endpoints', () => {
  let server;
  let stop;
  let baseUrl;

  beforeAll(async () => {
    const app = createTrafficPulseServer({ enableSimulationLoop: false });
    server = app.server;
    stop = app.stop;
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    stop();
    await new Promise((resolve) => server.close(resolve));
  });

  it('serves /api/health with security headers', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-frame-options')).toBe('DENY');

    const body = await res.json();
    expect(body.status).toBe('ok');
    expect(body.service).toBe('traffic-pulse');
    expect(body.pulseScore).toBeTypeOf('number');
  });

  it('serves Prometheus metrics at /metrics', async () => {
    const res = await fetch(`${baseUrl}/metrics`);
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain('# TYPE traffic_pulse_score gauge');
    expect(text).toContain('traffic_pulse_active_incidents');
  });

  it('generates a scannable QR data URL at /api/network-info', async () => {
    const res = await fetch(`${baseUrl}/api/network-info?url=http://172.20.10.2:3010`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.qrTargetUrl).toBe('http://172.20.10.2:3010');
    expect(data.qrDataUrl.startsWith('data:image/png;base64,')).toBe(true);
  });

  it('enforces User registration with contact info, role-based redirects, and Admin-only RBAC', async () => {
    // Unauthenticated post is rejected
    const unauthPost = await fetch(`${baseUrl}/api/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'bottleneck', corridorId: 'COR-N1' }),
    });
    expect(unauthPost.status).toBe(401);

    // Register a new user with full contact info
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Ananya Rao',
        phone: '9876543210',
        email: 'ananya@mysuru.in',
        password: 'UserPass123',
      }),
    });
    expect(regRes.status).toBe(201);
    const regData = await regRes.json();
    expect(regData.user.role).toBe('user');
    expect(regData.redirectTo).toBe('/');
    const userToken = regData.token;

    // Registered user logs in and gets routed to User side ('/')
    const userLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: '9876543210', password: 'UserPass123' }),
    });
    expect(userLogin.status).toBe(200);
    expect((await userLogin.json()).redirectTo).toBe('/');

    // User posts an incident — contact details are automatically attached
    const createRes = await fetch(`${baseUrl}/api/incidents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        type: 'bottleneck',
        corridorId: 'COR-N1',
        title: 'API Integration Test Jam',
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.incident.title).toBe('API Integration Test Jam');
    expect(created.incident.reportedBy).toBe('Ananya Rao (9876543210)');

    // User is blocked (403) from Admin emergency corridor creation
    const userForbidden = await fetch(`${baseUrl}/api/emergency-corridors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({ originId: 'INT-01', destinationId: 'INT-05' }),
    });
    expect(userForbidden.status).toBe(403);

    // Admin logs in and gets routed to Admin side ('/admin')
    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin', password: 'Admin@123' }),
    });
    expect(adminLogin.status).toBe(200);
    const adminBody = await adminLogin.json();
    expect(adminBody.user.role).toBe('admin');
    expect(adminBody.redirectTo).toBe('/admin');
    const adminToken = adminBody.token;

    // Admin resolves incident and manages emergency corridor
    const patchRes = await fetch(`${baseUrl}/api/incidents/${created.incident.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'resolved' }),
    });
    expect(patchRes.status).toBe(200);

    const routeRes = await fetch(`${baseUrl}/api/route?from=INT-01&to=INT-06`);
    expect(routeRes.status).toBe(200);
    const routeData = await routeRes.json();
    expect(routeData.route.pathNodes[0]).toBe('INT-01');

    const emgCreate = await fetch(`${baseUrl}/api/emergency-corridors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        originId: 'INT-01',
        destinationId: 'INT-05',
        serviceType: 'ambulance',
        unitId: 'KA-09-108',
      }),
    });
    expect(emgCreate.status).toBe(201);
    const emgBody = await emgCreate.json();
    expect(emgBody.mission.originId).toBe('INT-01');
    expect(emgBody.state.emergencyMissions).toHaveLength(1);

    const emgDelete = await fetch(`${baseUrl}/api/emergency-corridors/${emgBody.mission.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(emgDelete.status).toBe(200);
    const clearedBody = await emgDelete.json();
    expect(clearedBody.state.emergencyMissions).toHaveLength(0);
  });

  it('serves separate User (/) and Admin (/admin) HTML pages when dist exists', async () => {
    const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-dist-'));
    fs.writeFileSync(path.join(tmpDist, 'index.html'), '<title>User Page</title>');
    fs.writeFileSync(path.join(tmpDist, 'admin.html'), '<title>Admin Page</title>');

    const app = createTrafficPulseServer({ distDir: tmpDist, enableSimulationLoop: false });
    await new Promise((resolve) => app.server.listen(0, '127.0.0.1', resolve));
    const port = app.server.address().port;

    try {
      const userHtml = await (await fetch(`http://127.0.0.1:${port}/`)).text();
      const userAliasHtml = await (await fetch(`http://127.0.0.1:${port}/user`)).text();
      const adminHtml = await (await fetch(`http://127.0.0.1:${port}/admin`)).text();

      expect(userHtml).toContain('User Page');
      expect(userAliasHtml).toContain('User Page');
      expect(adminHtml).toContain('Admin Page');
    } finally {
      app.stop();
      await new Promise((resolve) => app.server.close(resolve));
      fs.rmSync(tmpDist, { recursive: true, force: true });
    }
  });
});
