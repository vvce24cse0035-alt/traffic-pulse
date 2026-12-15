import { describe, expect, it } from 'vitest';
import {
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

describe('Traffic Pulse Simulation Engine', () => {
  it('computes initial telemetry within valid bounds', () => {
    const state = createInitialState();
    const telemetry = computeTelemetry(state);

    expect(telemetry.pulseScore).toBeGreaterThanOrEqual(12);
    expect(telemetry.pulseScore).toBeLessThanOrEqual(98);
    expect(telemetry.activeIncidentsCount).toBe(3);
    expect(telemetry.criticalIncidentsCount).toBe(1);
    expect(telemetry.avgSpeedKmh).toBeGreaterThan(0);
  });

  it('creates an incident, lowers corridor speed, and resolves cleanly', () => {
    const initial = createInitialState();
    const targetCorridor = initial.corridors[0];
    const { state: withIncident, incident } = createIncident(initial, {
      type: 'collision',
      corridorId: targetCorridor.id,
      title: 'Test Collision',
    });

    expect(incident.status).toBe('active');
    expect(incident.severity).toBe('critical');
    const slowed = withIncident.corridors.find((c) => c.id === targetCorridor.id);
    expect(slowed.currentSpeedKmh).toBeLessThan(targetCorridor.currentSpeedKmh);

    const resolvedState = updateIncidentStatus(withIncident, incident.id, 'resolved');
    const resolved = resolvedState.incidents.find((i) => i.id === incident.id);
    expect(resolved.status).toBe('resolved');
    expect(resolved.etaClearMin).toBe(0);
  });

  it('increments citizen confirmations on an active incident', () => {
    const initial = createInitialState();
    const target = initial.incidents[0];
    const next = confirmIncident(initial, target.id);
    const updated = next.incidents.find((i) => i.id === target.id);
    expect(updated.confirmations).toBe((target.confirmations || 1) + 1);
  });

  it('activates Emergency Green-Wave and improves corridor speed', () => {
    const initial = createInitialState();
    const corridorId = 'COR-C1';
    const next = toggleGreenWave(initial, corridorId);

    expect(next.greenWaveCorridors).toContain(corridorId);
    const updated = next.corridors.find((c) => c.id === corridorId);
    expect(updated.greenWave).toBe(true);
    expect(updated.currentSpeedKmh).toBeGreaterThan(
      initial.corridors.find((c) => c.id === corridorId).currentSpeedKmh
    );
  });

  it('creates and clears a multi-corridor Emergency Service Path across Mysuru junctions', () => {
    const initial = createInitialState();
    const created = createEmergencyPath(initial, {
      originId: 'INT-01',
      destinationId: 'INT-06',
      serviceType: 'ambulance',
      unitId: 'KA-09-G-108',
    });

    expect(created).not.toBeNull();
    expect(created.mission.originName).toBe('Gokulam Circle');
    expect(created.mission.destinationName).toBe('Hardinge Circle (Palace East)');
    expect(created.mission.corridorIds.length).toBeGreaterThan(0);
    for (const corId of created.mission.corridorIds) {
      expect(created.state.greenWaveCorridors).toContain(corId);
    }

    const cleared = clearEmergencyPath(created.state, created.mission.id);
    expect(cleared.emergencyMissions).toHaveLength(0);
    expect(cleared.greenWaveCorridors).toHaveLength(0);
  });

  it('rebalances signals across all intersections and increments counter', () => {
    const initial = createInitialState();
    const rebalanced = rebalanceAllSignals(initial);

    expect(rebalanced.rebalanceCount).toBe(1);
    expect(rebalanced.intersections.every((n) => n.smartMode)).toBe(true);
    expect(computeTelemetry(rebalanced).pulseScore).toBeGreaterThanOrEqual(
      computeTelemetry(initial).pulseScore
    );
  });

  it('simulates rush-hour surge and recovers via signal rebalance', () => {
    const initial = createInitialState();
    const surged = triggerRushHour(initial);
    expect(computeTelemetry(surged).avgSpeedKmh).toBeLessThanOrEqual(
      computeTelemetry(initial).avgSpeedKmh
    );

    const recovered = rebalanceAllSignals(surged);
    expect(computeTelemetry(recovered).pulseScore).toBeGreaterThan(
      computeTelemetry(surged).pulseScore
    );
  });

  it('computes valid shortest-delay route between distinct intersections', () => {
    const state = createInitialState();
    const route = computeBestRoute(state, 'INT-01', 'INT-09');

    expect(route).not.toBeNull();
    expect(route.pathNodes[0]).toBe('INT-01');
    expect(route.pathNodes[route.pathNodes.length - 1]).toBe('INT-09');
    expect(route.totalEtaMin).toBeGreaterThan(0);
    expect(route.segments.length).toBe(route.pathNodes.length - 1);
  });

  it('advances simulation ticks, respects severity clearance times (High 10m, Medium 5m, Simple 2m), and exposes Prometheus metrics', () => {
    const startMs = 1_700_000_000_000;
    let sim = createInitialState(startMs);
    expect(sim.autopilotEnabled).toBe(true);

    // Simple ('low') incident resolves in < 3 mins (2 mins)
    const createdSimple = createIncident(sim, {
      type: 'roadwork',
      corridorId: 'COR-N1',
      severity: 'low',
      title: 'Minor cone block',
    });
    expect(createdSimple.incident.etaClearMin).toBe(2);

    // After 2 real minutes, autopilot has dispatched & balanced, and 10m/5m incidents remain active
    sim = advanceSimulationTick(sim, startMs + 2 * 60_000);
    expect(sim.rebalanceCount).toBeGreaterThan(0);
    expect(sim.aiLog.length).toBeGreaterThan(1);
    expect(sim.incidents.every((inc) => inc.status !== 'resolved')).toBe(true);
    expect(sim.incidents.find((inc) => inc.id === 'INC-1042').etaClearMin).toBe(8);
    expect(sim.incidents.find((inc) => inc.id === 'INC-1044').etaClearMin).toBe(3);

    // After 6 real minutes, the 5m medium incident resolves while 10m high/critical remain
    sim = advanceSimulationTick(sim, startMs + 6 * 60_000);
    expect(sim.incidents.find((inc) => inc.id === 'INC-1044').status).toBe('resolved');
    expect(sim.incidents.find((inc) => inc.id === 'INC-1042').status).toBe('dispatched');
    expect(sim.incidents.find((inc) => inc.id === 'INC-1042').etaClearMin).toBe(4);

    const paused = toggleAutopilot(sim, false);
    expect(paused.autopilotEnabled).toBe(false);

    const metrics = formatPrometheusMetrics(sim, { totalRequests: 12, errorCount: 0 });
    expect(metrics).toContain('traffic_pulse_score');
    expect(metrics).toContain('traffic_pulse_http_requests_total 12');
    expect(metrics).toContain('traffic_pulse_corridor_speed_kmh');
  });
});
