import React, { useMemo, useState } from 'react';
import { Ambulance, CheckCircle2, Route, Siren } from 'lucide-react';
import { EMERGENCY_SERVICE_TYPES, computeBestRoute } from '../../shared/trafficEngine.js';

export default function EmergencyCorridorPanel({
  state,
  onCreateEmergencyPath,
  onClearEmergencyPath,
}) {
  const [serviceType, setServiceType] = useState('ambulance');
  const [originId, setOriginId] = useState('INT-01');
  const [destinationId, setDestinationId] = useState('INT-05');
  const [unitId, setUnitId] = useState('KA-09-G-108');
  const [submitting, setSubmitting] = useState(false);

  const previewRoute = useMemo(
    () => computeBestRoute(state, originId, destinationId),
    [state, originId, destinationId]
  );

  const activeMissions = state.emergencyMissions || [];

  async function handleSubmit(e) {
    e.preventDefault();
    if (!previewRoute) return;
    setSubmitting(true);
    try {
      await onCreateEmergencyPath({
        serviceType,
        originId,
        destinationId,
        unitId,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <Ambulance size={17} color="#38bdf8" />
          Emergency Service Corridor Builder (From → To)
        </div>
        <span className="badge badge-medium">
          {activeMissions.length} active path(s)
        </span>
      </div>

      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="emg-service">Emergency Service</label>
              <select
                id="emg-service"
                className="select"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                {EMERGENCY_SERVICE_TYPES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="emg-unit">Vehicle / Dispatch ID</label>
              <input
                id="emg-unit"
                className="input"
                type="text"
                placeholder="e.g., KA-09-G-108"
                value={unitId}
                onChange={(e) => setUnitId(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="emg-from">Origin Junction (Entry)</label>
              <select
                id="emg-from"
                className="select"
                value={originId}
                onChange={(e) => setOriginId(e.target.value)}
              >
                {state.intersections.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="emg-to">Destination Junction (Target)</label>
              <select
                id="emg-to"
                className="select"
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
              >
                {state.intersections.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {previewRoute ? (
            <div
              style={{
                marginTop: '10px',
                padding: '9px 12px',
                borderRadius: '9px',
                background: 'rgba(56, 189, 248, 0.1)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                fontSize: '0.78rem',
                color: '#bae6fd',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Route size={14} color="#38bdf8" />
                {previewRoute.pathNodes
                  .map((id) => state.intersections.find((n) => n.id === id)?.name || id)
                  .join(' → ')}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', color: '#7dd3fc' }}>
                Priority ETA: ~{Number(Math.max(1.5, previewRoute.totalEtaMin * 0.72).toFixed(1))} min
              </span>
            </div>
          ) : (
            <div style={{ marginTop: '10px', fontSize: '0.78rem', color: '#fda4af' }}>
              Select distinct Origin and Destination junctions to build an emergency path.
            </div>
          )}

          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!previewRoute || submitting}
            >
              <Siren size={15} />
              {submitting ? 'Clearing Signals...' : 'Clear Emergency Green-Wave Path'}
            </button>
          </div>
        </form>

        {/* Active Emergency Service Corridors */}
        {activeMissions.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Active Emergency Corridors on Mysuru Grid
            </div>
            {activeMissions.map((m) => (
              <div
                key={m.id}
                style={{
                  background: 'rgba(14, 26, 40, 0.88)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#e0f2fe' }}>
                    {m.serviceLabel} • <code>{m.unitId}</code>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#7dd3fc' }}>
                    {m.originName} → {m.destinationName} ({m.corridorIds.length} arterials • ETA {m.etaMin}m)
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-emerald"
                  onClick={() => onClearEmergencyPath(m.id)}
                >
                  <CheckCircle2 size={13} /> Complete &amp; Release
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
