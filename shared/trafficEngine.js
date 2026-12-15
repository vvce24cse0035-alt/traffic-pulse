/**
 * Traffic Pulse Core Simulation & Telemetry Engine (Mysuru, Karnataka Network).
 * Shared by both the Node.js API server and the React UI fallback mode.
 */

export const INCIDENT_TYPES = [
  { id: 'collision', label: 'Vehicle Collision', defaultSeverity: 'critical', speedPenalty: 0.45 },
  { id: 'bottleneck', label: 'Severe Bottleneck', defaultSeverity: 'high', speedPenalty: 0.35 },
  { id: 'signal_fault', label: 'Signal Controller Fault', defaultSeverity: 'high', speedPenalty: 0.3 },
  { id: 'roadwork', label: 'Lane Closure / Roadwork', defaultSeverity: 'medium', speedPenalty: 0.2 },
  { id: 'waterlogging', label: 'Waterlogging / Hazard', defaultSeverity: 'medium', speedPenalty: 0.25 },
];

export const EMERGENCY_SERVICE_TYPES = [
  { id: 'ambulance', label: 'Ambulance (108 / K.R. Hospital)' },
  { id: 'fire', label: 'Fire & Rescue Tender' },
  { id: 'police', label: 'Police Rapid Escort' },
  { id: 'disaster', label: 'Disaster Response Unit' },
];

export const INITIAL_INTERSECTIONS = [
  { id: 'INT-01', name: 'Gokulam Circle', x: 170, y: 110, phase: 'NS_GREEN', countdown: 18, cycleSec: 45, queueNS: 14, queueEW: 22, smartMode: true },
  { id: 'INT-02', name: 'Metropole Circle', x: 420, y: 115, phase: 'EW_GREEN', countdown: 12, cycleSec: 50, queueNS: 28, queueEW: 11, smartMode: true },
  { id: 'INT-03', name: 'Columbia Asia Jn (Ring Rd)', x: 675, y: 110, phase: 'NS_GREEN', countdown: 24, cycleSec: 45, queueNS: 9, queueEW: 15, smartMode: true },
  { id: 'INT-04', name: 'Kukkarahalli Gate', x: 165, y: 265, phase: 'EW_GREEN', countdown: 9, cycleSec: 40, queueNS: 19, queueEW: 16, smartMode: true },
  { id: 'INT-05', name: 'K.R. Circle (Palace North)', x: 420, y: 265, phase: 'NS_GREEN', countdown: 6, cycleSec: 55, queueNS: 34, queueEW: 31, smartMode: false },
  { id: 'INT-06', name: 'Hardinge Circle (Palace East)', x: 670, y: 265, phase: 'EW_GREEN', countdown: 21, cycleSec: 45, queueNS: 12, queueEW: 18, smartMode: true },
  { id: 'INT-07', name: 'Bogadi Ring Road', x: 175, y: 425, phase: 'NS_GREEN', countdown: 15, cycleSec: 40, queueNS: 11, queueEW: 14, smartMode: true },
  { id: 'INT-08', name: 'Ramaswamy Circle', x: 420, y: 425, phase: 'EW_GREEN', countdown: 14, cycleSec: 50, queueNS: 24, queueEW: 20, smartMode: false },
  { id: 'INT-09', name: 'Chamundi Foothills Jn', x: 675, y: 425, phase: 'NS_GREEN', countdown: 27, cycleSec: 45, queueNS: 10, queueEW: 13, smartMode: true },
];

export const INITIAL_CORRIDORS = [
  { id: 'COR-N1', name: 'KRS Road (Gokulam–Metropole)', from: 'INT-01', to: 'INT-02', freeFlowKmh: 55, currentSpeedKmh: 38, volumeVehHr: 1820, capacityVehHr: 2200, greenWave: false },
  { id: 'COR-N2', name: 'Bannimantap Ring Link', from: 'INT-02', to: 'INT-03', freeFlowKmh: 60, currentSpeedKmh: 49, volumeVehHr: 1410, capacityVehHr: 2400, greenWave: false },
  { id: 'COR-M1', name: 'Hunsur Road (Lake–K.R. Circle)', from: 'INT-04', to: 'INT-05', freeFlowKmh: 45, currentSpeedKmh: 21, volumeVehHr: 2050, capacityVehHr: 2100, greenWave: false },
  { id: 'COR-M2', name: 'Sayyaji Rao – Hardinge Rd', from: 'INT-05', to: 'INT-06', freeFlowKmh: 50, currentSpeedKmh: 29, volumeVehHr: 1790, capacityVehHr: 2200, greenWave: false },
  { id: 'COR-S1', name: 'Bogadi – Double Road', from: 'INT-07', to: 'INT-08', freeFlowKmh: 50, currentSpeedKmh: 36, volumeVehHr: 1520, capacityVehHr: 2000, greenWave: false },
  { id: 'COR-S2', name: 'MG Road – Lalitha Mahal', from: 'INT-08', to: 'INT-09', freeFlowKmh: 65, currentSpeedKmh: 54, volumeVehHr: 1290, capacityVehHr: 2500, greenWave: false },
  { id: 'COR-W1', name: 'Valmiki – University Rd', from: 'INT-01', to: 'INT-04', freeFlowKmh: 50, currentSpeedKmh: 34, volumeVehHr: 1640, capacityVehHr: 2100, greenWave: false },
  { id: 'COR-W2', name: 'Kukkarahalli – Bogadi Link', from: 'INT-04', to: 'INT-07', freeFlowKmh: 48, currentSpeedKmh: 39, volumeVehHr: 1180, capacityVehHr: 1900, greenWave: false },
  { id: 'COR-C1', name: 'JLB Road North (Metropole–K.R.)', from: 'INT-02', to: 'INT-05', freeFlowKmh: 45, currentSpeedKmh: 19, volumeVehHr: 2140, capacityVehHr: 2200, greenWave: false },
  { id: 'COR-C2', name: 'Chamaraja Double Road', from: 'INT-05', to: 'INT-08', freeFlowKmh: 45, currentSpeedKmh: 24, volumeVehHr: 1890, capacityVehHr: 2100, greenWave: false },
  { id: 'COR-E1', name: 'Mysuru–Bengaluru Hwy Spur', from: 'INT-03', to: 'INT-06', freeFlowKmh: 60, currentSpeedKmh: 48, volumeVehHr: 1480, capacityVehHr: 2400, greenWave: false },
  { id: 'COR-E2', name: 'Nanjangud – Chamundi Hill Rd', from: 'INT-06', to: 'INT-09', freeFlowKmh: 60, currentSpeedKmh: 51, volumeVehHr: 1350, capacityVehHr: 2400, greenWave: false },
];

export function getClearanceMinutesForSeverity(severity) {
  if (severity === 'critical' || severity === 'high') return 10;
  if (severity === 'medium') return 5;
  return 2; // Simple / low severity (< 3 mins)
}

export const INITIAL_INCIDENTS = [
  {
    id: 'INC-1042',
    type: 'collision',
    title: 'Two-vehicle stall near K.R. Circle (Devaraja Market)',
    corridorId: 'COR-C1',
    intersectionId: 'INT-05',
    severity: 'critical',
    status: 'active',
    reportedBy: 'Mysuru Traffic Cam #14',
    confirmations: 4,
    description: 'Southbound lane restricted on JLB Road approaching K.R. Circle; K.R. Hospital access route impacted.',
    createdAt: new Date(Date.now() - 14 * 60000).toISOString(),
    etaClearMin: 10,
  },
  {
    id: 'INC-1043',
    type: 'signal_fault',
    title: 'Signal timing drift at Ramaswamy Circle',
    corridorId: 'COR-C2',
    intersectionId: 'INT-08',
    severity: 'high',
    status: 'dispatched',
    reportedBy: 'IoT Loop Sensor',
    confirmations: 2,
    description: 'Fixed fallback cycle causing 3.2 min queues on Chamaraja Double Road approach.',
    createdAt: new Date(Date.now() - 27 * 60000).toISOString(),
    etaClearMin: 10,
  },
  {
    id: 'INC-1044',
    type: 'roadwork',
    title: 'Smart-City pipeline work on Hunsur Road',
    corridorId: 'COR-M1',
    intersectionId: 'INT-04',
    severity: 'medium',
    status: 'active',
    reportedBy: 'Citizen Report #882',
    confirmations: 6,
    description: 'Left lane narrowed near Kukkarahalli Gate; spillover toward University Campus.',
    createdAt: new Date(Date.now() - 42 * 60000).toISOString(),
    etaClearMin: 5,
  },
];

export const HOURLY_TREND_BASELINE = [
  { hour: '06:00', pulse: 91, avgSpeed: 52, incidents: 1 },
  { hour: '08:00', pulse: 64, avgSpeed: 31, incidents: 4 },
  { hour: '10:00', pulse: 72, avgSpeed: 37, incidents: 3 },
  { hour: '12:00', pulse: 76, avgSpeed: 40, incidents: 2 },
  { hour: '14:00', pulse: 79, avgSpeed: 42, incidents: 2 },
  { hour: '16:00', pulse: 68, avgSpeed: 34, incidents: 3 },
  { hour: '18:00', pulse: 56, avgSpeed: 26, incidents: 6 },
  { hour: '20:00', pulse: 71, avgSpeed: 36, incidents: 3 },
];

export function createInitialState(nowMs = Date.now()) {
  return {
    intersections: INITIAL_INTERSECTIONS.map((i) => ({ ...i })),
    corridors: INITIAL_CORRIDORS.map((c) => ({ ...c })),
    incidents: INITIAL_INCIDENTS.map((inc) => ({
      ...inc,
      createdAtMs: nowMs,
      clearAtMs: nowMs + (inc.etaClearMin || 15) * 60_000,
    })),
    greenWaveCorridors: [],
    emergencyMissions: [],
    rebalanceCount: 0,
    autopilotEnabled: true,
    tickCount: 0,
    aiLog: [
      {
        id: 'AI-0',
        timestamp: new Date(nowMs).toISOString(),
        kind: 'system',
        message: 'Mysuru Traffic Autopilot active — monitoring 9 junctions & 12 corridors.',
      },
    ],
    lastUpdatedAt: new Date(nowMs).toISOString(),
  };
}

/**
 * Appends an entry to the rolling autonomous AI log (keeps latest 8 entries).
 */
function appendAiLog(aiLog = [], kind, message, tickCount = 0) {
  const entry = {
    id: `AI-${tickCount}-${aiLog.length}`,
    timestamp: new Date().toISOString(),
    kind,
    message,
  };
  return [entry, ...aiLog].slice(0, 8);
}

/**
 * Computes congestion ratio (0 = free flow, 1+ = gridlock) for a single corridor.
 */
export function getCorridorCongestionRatio(corridor, activeIncidents = []) {
  const volumeLoad = corridor.volumeVehHr / Math.max(1, corridor.capacityVehHr);
  const speedDrop = 1 - corridor.currentSpeedKmh / Math.max(1, corridor.freeFlowKmh);
  const incidentPenalty = activeIncidents
    .filter((inc) => inc.corridorId === corridor.id && inc.status !== 'resolved')
    .reduce((acc, inc) => {
      if (inc.severity === 'critical') return acc + 0.28;
      if (inc.severity === 'high') return acc + 0.18;
      return acc + 0.1;
    }, 0);
  const greenWaveBonus = corridor.greenWave ? -0.18 : 0;
  return Math.max(0.05, Math.min(1, volumeLoad * 0.45 + speedDrop * 0.55 + incidentPenalty + greenWaveBonus));
}

/**
 * Computes overall City Pulse Score (0-100, higher is healthier traffic flow) and KPI telemetry.
 */
export function computeTelemetry(state) {
  const activeIncidents = state.incidents.filter((i) => i.status !== 'resolved');
  const criticalCount = activeIncidents.filter((i) => i.severity === 'critical').length;

  const avgSpeed =
    state.corridors.reduce((sum, c) => sum + c.currentSpeedKmh, 0) /
    Math.max(1, state.corridors.length);

  const avgFreeFlow =
    state.corridors.reduce((sum, c) => sum + c.freeFlowKmh, 0) /
    Math.max(1, state.corridors.length);

  const avgQueue =
    state.intersections.reduce((sum, n) => sum + n.queueNS + n.queueEW, 0) /
    Math.max(1, state.intersections.length);

  const speedHealth = (avgSpeed / Math.max(1, avgFreeFlow)) * 100;
  const incidentPenalty = activeIncidents.reduce(
    (sum, i) => sum + (i.severity === 'critical' ? 7 : i.severity === 'high' ? 4 : 2),
    0
  );
  const queuePenalty = Math.max(0, (avgQueue - 24) * 0.45);
  const greenWaveBonus = state.greenWaveCorridors.length * 2.5;

  const pulseScore = Math.round(Math.max(12, Math.min(98, speedHealth - incidentPenalty - queuePenalty + greenWaveBonus)));

  const statusLabel =
    pulseScore >= 78 ? 'Optimal Flow' : pulseScore >= 58 ? 'Moderate Load' : 'Congestion Alert';

  const estimatedIdleCo2KgHr = Math.round(avgQueue * state.intersections.length * 1.45);
  const avgDelayMin = Number(Math.max(1.2, (100 - pulseScore) * 0.24).toFixed(1));

  return {
    pulseScore,
    statusLabel,
    avgSpeedKmh: Math.round(avgSpeed),
    activeIncidentsCount: activeIncidents.length,
    criticalIncidentsCount: criticalCount,
    avgQueueVehicles: Math.round(avgQueue),
    avgDelayMin,
    estimatedIdleCo2KgHr,
    greenWaveCount: state.greenWaveCorridors.length,
    smartIntersectionsCount: state.intersections.filter((n) => n.smartMode).length,
  };
}

/**
 * Toggles Autonomous Self-Healing Autopilot on or off.
 */
export function toggleAutopilot(state, enabled) {
  const nextEnabled = typeof enabled === 'boolean' ? enabled : !state.autopilotEnabled;
  return {
    ...state,
    autopilotEnabled: nextEnabled,
    aiLog: appendAiLog(
      state.aiLog,
      'system',
      nextEnabled
        ? 'Autonomous Autopilot enabled — signals, Green-Waves, and incident triage are automatic.'
        : 'Autonomous Autopilot paused — manual operator control active.',
      state.tickCount || 0
    ),
    lastUpdatedAt: new Date().toISOString(),
  };
}

/**
 * Advances simulation by one tick (signals count down, queues & speeds fluctuate,
 * and when Autopilot is enabled, signals/incidents/Green-Waves self-heal at real-time pace).
 */
export function advanceSimulationTick(state, nowMs = Date.now()) {
  const nextTick = (state.tickCount || 0) + 1;
  let aiLog = state.aiLog || [];
  let rebalanceCount = state.rebalanceCount || 0;
  let greenWaveCorridors = [...(state.greenWaveCorridors || [])];
  const emergencyMissions = state.emergencyMissions || [];
  const activeBefore = state.incidents.filter((i) => i.status !== 'resolved');

  let intersections = state.intersections.map((node) => {
    let countdown = node.countdown - 3;
    let phase = node.phase;
    let queueNS = node.queueNS;
    let queueEW = node.queueEW;

    const isGreenWaveNode = state.corridors.some(
      (c) => c.greenWave && (c.from === node.id || c.to === node.id)
    );

    if (countdown <= 0) {
      phase = phase === 'NS_GREEN' ? 'EW_GREEN' : 'NS_GREEN';
      countdown = node.smartMode ? Math.max(24, Math.round(node.cycleSec * 0.85)) : node.cycleSec;
    }

    const drainRate = isGreenWaveNode ? 5 : node.smartMode ? 3 : 2;
    const arrivalNS = Math.floor(Math.random() * 3);
    const arrivalEW = Math.floor(Math.random() * 3);

    if (phase === 'NS_GREEN') {
      queueNS = Math.max(2, queueNS - drainRate + arrivalNS);
      queueEW = Math.min(48, queueEW + 1 + arrivalEW);
    } else {
      queueEW = Math.max(2, queueEW - drainRate + arrivalEW);
      queueNS = Math.min(48, queueNS + 1 + arrivalNS);
    }

    return { ...node, phase, countdown, queueNS, queueEW };
  });

  let corridors = state.corridors.map((corridor) => {
    const incidentSlowdown = activeBefore
      .filter((inc) => inc.corridorId === corridor.id)
      .reduce((acc, inc) => acc + (inc.severity === 'critical' ? 14 : inc.severity === 'high' ? 9 : 5), 0);

    const drift = Math.round((Math.random() - 0.48) * 4);
    const baseTarget = corridor.greenWave
      ? Math.round(corridor.freeFlowKmh * 0.92)
      : Math.round(corridor.freeFlowKmh * (1 - (corridor.volumeVehHr / corridor.capacityVehHr) * 0.42));

    const targetSpeed = Math.max(10, Math.min(corridor.freeFlowKmh, baseTarget - incidentSlowdown + drift));
    const smoothedSpeed = Math.round(corridor.currentSpeedKmh * 0.65 + targetSpeed * 0.35);

    return {
      ...corridor,
      currentSpeedKmh: Math.max(8, Math.min(corridor.freeFlowKmh, smoothedSpeed)),
    };
  });

  let incidents = state.incidents.map((inc) => ({ ...inc }));

  if (state.autopilotEnabled !== false) {
    const resolvedCorridorIds = new Set();

    incidents = incidents.map((inc) => {
      if (inc.status === 'resolved') return inc;

      const createdAtMs = inc.createdAtMs || nowMs;
      const clearAtMs = inc.clearAtMs || nowMs + (inc.etaClearMin || 15) * 60_000;
      const remainingMs = clearAtMs - nowMs;
      const nextEta = Math.max(0, Math.ceil(remainingMs / 60_000));

      if (remainingMs <= 0) {
        resolvedCorridorIds.add(inc.corridorId);
        aiLog = appendAiLog(
          aiLog,
          'resolved',
          `Auto-resolved ${inc.id} (${inc.corridorId}); normal Mysuru traffic flow restored.`,
          nextTick
        );
        return { ...inc, status: 'resolved', etaClearMin: 0, createdAtMs, clearAtMs };
      }

      if (inc.status === 'active' && nowMs - createdAtMs >= 20_000) {
        aiLog = appendAiLog(
          aiLog,
          'dispatch',
          `Autopilot dispatched Mysuru Traffic Patrol to ${inc.id} (${inc.severity}).`,
          nextTick
        );
        return { ...inc, status: 'dispatched', etaClearMin: nextEta, createdAtMs, clearAtMs };
      }

      return { ...inc, etaClearMin: nextEta, createdAtMs, clearAtMs };
    });

    if (resolvedCorridorIds.size > 0) {
      corridors = corridors.map((c) =>
        resolvedCorridorIds.has(c.id)
          ? { ...c, currentSpeedKmh: Math.min(c.freeFlowKmh, c.currentSpeedKmh + 10) }
          : c
      );
    }

    const missionProtectedCorridors = new Set(
      emergencyMissions.flatMap((m) => m.corridorIds || [])
    );

    const criticalCorridors = new Set(
      incidents
        .filter((i) => i.status !== 'resolved' && i.severity === 'critical')
        .map((i) => i.corridorId)
    );

    for (const corId of criticalCorridors) {
      if (!greenWaveCorridors.includes(corId)) {
        greenWaveCorridors.push(corId);
        corridors = corridors.map((c) =>
          c.id === corId
            ? { ...c, greenWave: true, currentSpeedKmh: Math.min(c.freeFlowKmh, Math.round(c.freeFlowKmh * 0.88)) }
            : c
        );
        aiLog = appendAiLog(
          aiLog,
          'greenwave',
          `Auto-activated Emergency Green-Wave on ${corId} for critical incident.`,
          nextTick
        );
      }
    }

    const toRelease = greenWaveCorridors.filter(
      (corId) => !criticalCorridors.has(corId) && !missionProtectedCorridors.has(corId)
    );
    if (toRelease.length > 0) {
      greenWaveCorridors = greenWaveCorridors.filter(
        (corId) => criticalCorridors.has(corId) || missionProtectedCorridors.has(corId)
      );
      corridors = corridors.map((c) =>
        toRelease.includes(c.id) ? { ...c, greenWave: false } : c
      );
      aiLog = appendAiLog(
        aiLog,
        'greenwave',
        `Auto-released Emergency Green-Wave on ${toRelease.join(', ')} after clearance.`,
        nextTick
      );
    }

    const currentSnapshot = {
      ...state,
      intersections,
      corridors,
      incidents,
      greenWaveCorridors,
      emergencyMissions,
      rebalanceCount,
    };
    const telemetry = computeTelemetry(currentSnapshot);
    if (telemetry.avgQueueVehicles >= 36 || telemetry.pulseScore < 62) {
      intersections = intersections.map((node) => ({
        ...node,
        smartMode: true,
        phase: node.queueNS >= node.queueEW ? 'NS_GREEN' : 'EW_GREEN',
        cycleSec: Math.max(36, node.cycleSec - 2),
        queueNS: Math.max(4, Math.round(node.queueNS * 0.78)),
        queueEW: Math.max(4, Math.round(node.queueEW * 0.78)),
      }));
      corridors = corridors.map((c) => ({
        ...c,
        currentSpeedKmh: Math.min(c.freeFlowKmh, Math.round(c.currentSpeedKmh * 1.12 + 2)),
      }));
      rebalanceCount += 1;
      aiLog = appendAiLog(
        aiLog,
        'rebalance',
        `AI Autopilot rebalanced all 9 Mysuru signal cycles (Pulse ${telemetry.pulseScore} → recovering).`,
        nextTick
      );
    }

    const unresolvedCount = incidents.filter((i) => i.status !== 'resolved').length;
    if (unresolvedCount === 0 && nextTick % 10 === 0) {
      const sampleCorridor = corridors[nextTick % corridors.length];
      const sampleType = INCIDENT_TYPES[nextTick % INCIDENT_TYPES.length];
      const etaMin = getClearanceMinutesForSeverity(sampleType.defaultSeverity);
      const autoInc = {
        id: `INC-${1045 + incidents.length}`,
        type: sampleType.id,
        title: `${sampleType.label} detected on ${sampleCorridor.name}`,
        corridorId: sampleCorridor.id,
        intersectionId: sampleCorridor.to,
        severity: sampleType.defaultSeverity,
        status: 'active',
        reportedBy: 'Mysuru IoT Road Sensor',
        confirmations: 1,
        description: `Automated loop sensor detected slowdown on ${sampleCorridor.name}.`,
        createdAt: new Date(nowMs).toISOString(),
        createdAtMs: nowMs,
        etaClearMin: etaMin,
        clearAtMs: nowMs + etaMin * 60_000,
      };
      incidents = [autoInc, ...incidents].slice(0, 12);
      aiLog = appendAiLog(
        aiLog,
        'detect',
        `Sensor auto-detected ${autoInc.id} (${sampleType.label}) on ${sampleCorridor.id}.`,
        nextTick
      );
    }
  }

  return {
    ...state,
    intersections,
    corridors,
    incidents,
    greenWaveCorridors,
    emergencyMissions,
    rebalanceCount,
    tickCount: nextTick,
    aiLog,
    lastUpdatedAt: new Date(nowMs).toISOString(),
  };
}

/**
 * Rebalances signal timings across congested intersections (AI Signal Optimization).
 */
export function rebalanceAllSignals(state) {
  const intersections = state.intersections.map((node) => {
    const dominantAxis = node.queueNS >= node.queueEW ? 'NS_GREEN' : 'EW_GREEN';
    return {
      ...node,
      smartMode: true,
      phase: dominantAxis,
      cycleSec: Math.max(36, node.cycleSec - 4),
      queueNS: Math.max(4, Math.round(node.queueNS * 0.72)),
      queueEW: Math.max(4, Math.round(node.queueEW * 0.72)),
    };
  });

  const corridors = state.corridors.map((c) => ({
    ...c,
    currentSpeedKmh: Math.min(c.freeFlowKmh, Math.round(c.currentSpeedKmh * 1.16 + 2)),
  }));

  return {
    ...state,
    intersections,
    corridors,
    rebalanceCount: state.rebalanceCount + 1,
    lastUpdatedAt: new Date().toISOString(),
  };
}

/**
 * Simulates a peak-hour congestion surge across Mysuru corridors and intersections.
 */
export function triggerRushHour(state) {
  const intersections = state.intersections.map((node) => ({
    ...node,
    queueNS: Math.min(48, Math.round(node.queueNS * 1.45 + 6)),
    queueEW: Math.min(48, Math.round(node.queueEW * 1.45 + 6)),
  }));

  const corridors = state.corridors.map((c) => ({
    ...c,
    volumeVehHr: Math.min(c.capacityVehHr, Math.round(c.volumeVehHr * 1.22)),
    currentSpeedKmh: Math.max(10, Math.round(c.currentSpeedKmh * 0.68)),
  }));

  return {
    ...state,
    intersections,
    corridors,
    lastUpdatedAt: new Date().toISOString(),
  };
}

/**
 * Toggles Emergency Green-Wave priority on a specific corridor.
 */
export function toggleGreenWave(state, corridorId) {
  const exists = state.greenWaveCorridors.includes(corridorId);
  const greenWaveCorridors = exists
    ? state.greenWaveCorridors.filter((id) => id !== corridorId)
    : [...state.greenWaveCorridors, corridorId];

  const corridors = state.corridors.map((c) => {
    if (c.id !== corridorId) return c;
    const nextGreenWave = !exists;
    return {
      ...c,
      greenWave: nextGreenWave,
      currentSpeedKmh: nextGreenWave
        ? Math.min(c.freeFlowKmh, Math.max(c.currentSpeedKmh + 14, Math.round(c.freeFlowKmh * 0.88)))
        : Math.max(14, c.currentSpeedKmh - 8),
    };
  });

  return {
    ...state,
    corridors,
    greenWaveCorridors,
    lastUpdatedAt: new Date().toISOString(),
  };
}

/**
 * Creates a dedicated multi-corridor Emergency Service Path from Origin to Destination
 * and activates Green-Wave priority along every segment of the path.
 */
export function createEmergencyPath(state, { originId, destinationId, serviceType = 'ambulance', unitId = '' }) {
  const route = computeBestRoute(state, originId, destinationId);
  if (!route) return null;

  const serviceMeta =
    EMERGENCY_SERVICE_TYPES.find((s) => s.id === serviceType) || EMERGENCY_SERVICE_TYPES[0];
  const originName = state.intersections.find((n) => n.id === originId)?.name || originId;
  const destinationName = state.intersections.find((n) => n.id === destinationId)?.name || destinationId;
  const corridorIds = route.segments.map((s) => s.corridorId);

  const greenWaveCorridors = Array.from(new Set([...state.greenWaveCorridors, ...corridorIds]));
  const corridors = state.corridors.map((c) =>
    corridorIds.includes(c.id)
      ? {
          ...c,
          greenWave: true,
          currentSpeedKmh: Math.min(c.freeFlowKmh, Math.round(c.freeFlowKmh * 0.92)),
        }
      : c
  );

  const intersections = state.intersections.map((node) =>
    route.pathNodes.includes(node.id)
      ? {
          ...node,
          smartMode: true,
          queueNS: Math.max(3, Math.round(node.queueNS * 0.6)),
          queueEW: Math.max(3, Math.round(node.queueEW * 0.6)),
        }
      : node
  );

  const mission = {
    id: `EMG-${101 + (state.emergencyMissions?.length || 0)}`,
    serviceType: serviceMeta.id,
    serviceLabel: serviceMeta.label,
    unitId: (unitId || 'KA-09-EMG-108').trim(),
    originId,
    destinationId,
    originName,
    destinationName,
    pathNodes: route.pathNodes,
    corridorIds,
    etaMin: Number(Math.max(1.5, route.totalEtaMin * 0.72).toFixed(1)),
    createdAt: new Date().toISOString(),
  };

  return {
    state: {
      ...state,
      corridors,
      intersections,
      greenWaveCorridors,
      emergencyMissions: [mission, ...(state.emergencyMissions || [])],
      aiLog: appendAiLog(
        state.aiLog,
        'greenwave',
        `Emergency ${serviceMeta.label} corridor cleared: ${originName} → ${destinationName}.`,
        state.tickCount || 0
      ),
      lastUpdatedAt: new Date().toISOString(),
    },
    mission,
  };
}

/**
 * Clears an active Emergency Service Path and releases corridors not held by other missions.
 */
export function clearEmergencyPath(state, missionId) {
  const existing = state.emergencyMissions || [];
  const target = existing.find((m) => m.id === missionId);
  if (!target) return state;

  const remainingMissions = existing.filter((m) => m.id !== missionId);
  const stillProtected = new Set(remainingMissions.flatMap((m) => m.corridorIds || []));
  const criticalCorridors = new Set(
    state.incidents
      .filter((i) => i.status !== 'resolved' && i.severity === 'critical')
      .map((i) => i.corridorId)
  );

  const greenWaveCorridors = state.greenWaveCorridors.filter(
    (corId) =>
      !target.corridorIds.includes(corId) ||
      stillProtected.has(corId) ||
      criticalCorridors.has(corId)
  );

  const corridors = state.corridors.map((c) => ({
    ...c,
    greenWave: greenWaveCorridors.includes(c.id),
  }));

  return {
    ...state,
    corridors,
    greenWaveCorridors,
    emergencyMissions: remainingMissions,
    aiLog: appendAiLog(
      state.aiLog,
      'greenwave',
      `Completed emergency corridor ${target.id} (${target.originName} → ${target.destinationName}).`,
      state.tickCount || 0
    ),
    lastUpdatedAt: new Date().toISOString(),
  };
}

/**
 * Validates and creates a new incident record.
 */
export function createIncident(state, payload) {
  const typeMeta = INCIDENT_TYPES.find((t) => t.id === payload.type) || INCIDENT_TYPES[0];
  const corridor = state.corridors.find((c) => c.id === payload.corridorId) || state.corridors[0];
  const severity = ['critical', 'high', 'medium', 'low'].includes(payload.severity)
    ? payload.severity
    : typeMeta.defaultSeverity;

  const nowMs = Date.now();
  const etaClearMin = getClearanceMinutesForSeverity(severity);
  const newIncident = {
    id: `INC-${1045 + state.incidents.length}`,
    type: typeMeta.id,
    title: (payload.title || `${typeMeta.label} on ${corridor.name}`).trim(),
    corridorId: corridor.id,
    intersectionId: corridor.to,
    severity,
    status: 'active',
    reportedBy: (payload.reportedBy || 'Mysuru Citizen Portal').trim(),
    confirmations: 1,
    description: (payload.description || 'Reported via Traffic Pulse Mysuru portal.').trim(),
    createdAt: new Date(nowMs).toISOString(),
    createdAtMs: nowMs,
    etaClearMin,
    clearAtMs: nowMs + etaClearMin * 60_000,
  };

  const corridors = state.corridors.map((c) =>
    c.id === corridor.id
      ? { ...c, currentSpeedKmh: Math.max(10, Math.round(c.currentSpeedKmh * (1 - typeMeta.speedPenalty))) }
      : c
  );

  return {
    state: {
      ...state,
      corridors,
      incidents: [newIncident, ...state.incidents],
      lastUpdatedAt: new Date(nowMs).toISOString(),
    },
    incident: newIncident,
  };
}

/**
 * Updates incident lifecycle status ('active' | 'dispatched' | 'resolved').
 */
export function updateIncidentStatus(state, incidentId, nextStatus) {
  if (!['active', 'dispatched', 'resolved'].includes(nextStatus)) {
    return state;
  }

  let targetCorridorId = null;
  const incidents = state.incidents.map((inc) => {
    if (inc.id !== incidentId) return inc;
    targetCorridorId = inc.corridorId;
    return {
      ...inc,
      status: nextStatus,
      etaClearMin: nextStatus === 'resolved' ? 0 : nextStatus === 'dispatched' ? Math.max(5, inc.etaClearMin - 6) : inc.etaClearMin,
    };
  });

  const corridors =
    nextStatus === 'resolved' && targetCorridorId
      ? state.corridors.map((c) =>
          c.id === targetCorridorId
            ? { ...c, currentSpeedKmh: Math.min(c.freeFlowKmh, c.currentSpeedKmh + 10) }
            : c
        )
      : state.corridors;

  return {
    ...state,
    incidents,
    corridors,
    lastUpdatedAt: new Date().toISOString(),
  };
}

/**
 * Increments citizen confirmation count for an active incident.
 */
export function confirmIncident(state, incidentId) {
  const incidents = state.incidents.map((inc) =>
    inc.id === incidentId ? { ...inc, confirmations: (inc.confirmations || 1) + 1 } : inc
  );
  return {
    ...state,
    incidents,
    lastUpdatedAt: new Date().toISOString(),
  };
}

/**
 * Finds the best alternate route between two intersections using Dijkstra's algorithm
 * weighted by current speed and congestion penalties.
 */
export function computeBestRoute(state, originId, destinationId) {
  if (!originId || !destinationId || originId === destinationId) {
    return null;
  }

  const activeIncidents = state.incidents.filter((i) => i.status !== 'resolved');
  const adjacency = {};
  for (const node of state.intersections) {
    adjacency[node.id] = [];
  }

  for (const cor of state.corridors) {
    const ratio = getCorridorCongestionRatio(cor, activeIncidents);
    const travelTimeMin = Number(((1.6 / Math.max(8, cor.currentSpeedKmh)) * 60 * (1 + ratio * 0.35)).toFixed(1));
    adjacency[cor.from].push({ to: cor.to, corridor: cor, cost: travelTimeMin });
    adjacency[cor.to].push({ to: cor.from, corridor: cor, cost: travelTimeMin });
  }

  const dist = {};
  const prev = {};
  const visited = new Set();

  for (const node of state.intersections) {
    dist[node.id] = Infinity;
  }
  dist[originId] = 0;

  while (visited.size < state.intersections.length) {
    let current = null;
    let best = Infinity;
    for (const node of state.intersections) {
      if (!visited.has(node.id) && dist[node.id] < best) {
        best = dist[node.id];
        current = node.id;
      }
    }
    if (!current || current === destinationId) break;
    visited.add(current);

    for (const edge of adjacency[current] || []) {
      const alt = dist[current] + edge.cost;
      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = { nodeId: current, corridor: edge.corridor, cost: edge.cost };
      }
    }
  }

  if (!Number.isFinite(dist[destinationId])) return null;

  const pathNodes = [destinationId];
  const segments = [];
  let cursor = destinationId;
  while (prev[cursor]) {
    segments.unshift({
      corridorId: prev[cursor].corridor.id,
      corridorName: prev[cursor].corridor.name,
      etaMin: prev[cursor].cost,
      speedKmh: prev[cursor].corridor.currentSpeedKmh,
    });
    cursor = prev[cursor].nodeId;
    pathNodes.unshift(cursor);
  }

  return {
    originId,
    destinationId,
    pathNodes,
    segments,
    totalEtaMin: Number(dist[destinationId].toFixed(1)),
  };
}

/**
 * Formats Traffic Pulse telemetry into Prometheus exposition format.
 */
export function formatPrometheusMetrics(state, httpStats = { totalRequests: 0, errorCount: 0 }) {
  const telemetry = computeTelemetry(state);
  const lines = [
    '# HELP traffic_pulse_score Overall Mysuru city traffic health score (0-100)',
    '# TYPE traffic_pulse_score gauge',
    `traffic_pulse_score ${telemetry.pulseScore}`,
    '# HELP traffic_pulse_avg_speed_kmh Average corridor speed across Mysuru arterials',
    '# TYPE traffic_pulse_avg_speed_kmh gauge',
    `traffic_pulse_avg_speed_kmh ${telemetry.avgSpeedKmh}`,
    '# HELP traffic_pulse_active_incidents Number of unresolved traffic incidents',
    '# TYPE traffic_pulse_active_incidents gauge',
    `traffic_pulse_active_incidents ${telemetry.activeIncidentsCount}`,
    '# HELP traffic_pulse_critical_incidents Number of critical severity incidents',
    '# TYPE traffic_pulse_critical_incidents gauge',
    `traffic_pulse_critical_incidents ${telemetry.criticalIncidentsCount}`,
    '# HELP traffic_pulse_avg_delay_minutes Estimated average intersection delay in minutes',
    '# TYPE traffic_pulse_avg_delay_minutes gauge',
    `traffic_pulse_avg_delay_minutes ${telemetry.avgDelayMin}`,
    '# HELP traffic_pulse_idle_co2_kg_per_hour Estimated idle CO2 emissions in kg/hour',
    '# TYPE traffic_pulse_idle_co2_kg_per_hour gauge',
    `traffic_pulse_idle_co2_kg_per_hour ${telemetry.estimatedIdleCo2KgHr}`,
    '# HELP traffic_pulse_green_wave_corridors Active emergency green-wave corridors',
    '# TYPE traffic_pulse_green_wave_corridors gauge',
    `traffic_pulse_green_wave_corridors ${telemetry.greenWaveCount}`,
    '# HELP traffic_pulse_signal_rebalances_total Total AI signal rebalance operations',
    '# TYPE traffic_pulse_signal_rebalances_total counter',
    `traffic_pulse_signal_rebalances_total ${state.rebalanceCount}`,
    '# HELP traffic_pulse_http_requests_total Total API and web requests served',
    '# TYPE traffic_pulse_http_requests_total counter',
    `traffic_pulse_http_requests_total ${httpStats.totalRequests}`,
    '# HELP traffic_pulse_http_errors_total Total 5xx server errors',
    '# TYPE traffic_pulse_http_errors_total counter',
    `traffic_pulse_http_errors_total ${httpStats.errorCount}`,
  ];

  for (const cor of state.corridors) {
    lines.push(
      `traffic_pulse_corridor_speed_kmh{corridor="${cor.id}",name="${cor.name}"} ${cor.currentSpeedKmh}`
    );
  }

  return `${lines.join('\n')}\n`;
}
