import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bus,
  Car,
  Compass,
  Navigation,
  PlusCircle,
  ThumbsUp,
} from 'lucide-react';
import { INCIDENT_TYPES, computeBestRoute } from '../../shared/trafficEngine.js';
import CityPulseMap from './CityPulseMap.jsx';

const TRAVEL_MODES = [
  { id: 'car', label: 'Car', speedFactor: 1, co2Note: 'Standard lane routing' },
  { id: 'bike', label: 'Two-Wheeler', speedFactor: 0.85, co2Note: '15% faster urban filtering' },
  { id: 'bus', label: 'City Bus / Transit', speedFactor: 1.18, co2Note: 'Saves ~1.9 kg CO₂ vs solo car' },
];

export default function CommuterPortal({
  authUser,
  state,
  telemetry,
  selectedCorridorId,
  onSelectCorridor,
  highlightedRouteNodes,
  onHighlightRoute,
  onCreateIncident,
  onConfirmIncident,
}) {
  const [originId, setOriginId] = useState('INT-01');
  const [destinationId, setDestinationId] = useState('INT-09');
  const [travelMode, setTravelMode] = useState('car');

  const [type, setType] = useState('roadwork');
  const [corridorId, setCorridorId] = useState(state.corridors[0]?.id || 'COR-M1');
  const [severity, setSeverity] = useState('medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const activeAlerts = state.incidents.filter((i) => i.status !== 'resolved');
  const emergencyMissions = state.emergencyMissions || [];
  const modeMeta = TRAVEL_MODES.find((m) => m.id === travelMode) || TRAVEL_MODES[0];

  const baseRoute = useMemo(
    () => computeBestRoute(state, originId, destinationId),
    [state, originId, destinationId]
  );

  const routeKey = baseRoute ? baseRoute.pathNodes.join(',') : '';
  useEffect(() => {
    if (baseRoute?.pathNodes) {
      onHighlightRoute(baseRoute.pathNodes, true);
    }
  }, [routeKey]);

  const adjustedEta = baseRoute
    ? Number((baseRoute.totalEtaMin * modeMeta.speedFactor).toFixed(1))
    : null;

  const advisory =
    telemetry.pulseScore >= 78
      ? {
          color: '#10b981',
          headline: 'Smooth City Travel Conditions',
          tip: 'Major arterials are flowing cleanly. Normal departure schedule recommended.',
        }
      : telemetry.pulseScore >= 58
      ? {
          color: '#fbbf24',
          headline: 'Moderate Peak-Hour Delays',
          tip: 'Expect +5 to +8 min delays near central junctions. Check the Route Planner below.',
        }
      : {
          color: '#fb7185',
          headline: 'Heavy Congestion Alert — Plan Alternate Route',
          tip: `${telemetry.activeIncidentsCount} active incident(s) impacting central corridors. Avoid red zones on the map.`,
        };

  async function handleCitizenSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreateIncident({
        type,
        corridorId,
        severity,
        title: title.trim() || undefined,
        description: description.trim() || undefined,
      });
      setTitle('');
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Citizen Travel Advisory Banner */}
      <section className="commuter-hero">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <span className="badge badge-medium" style={{ width: 'fit-content' }}>
            <Navigation size={11} /> Mysuru Public Commuter Portal
          </span>
          <h2 style={{ margin: '4px 0 0', fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: advisory.color }}>
            {advisory.headline}
          </h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            {advisory.tip}
          </p>
        </div>

        <div className="commuter-stats">
          <div className="commuter-stat-pill">
            <span>City Flow Score</span>
            <strong style={{ color: advisory.color }}>{telemetry.pulseScore}/100</strong>
          </div>
          <div className="commuter-stat-pill">
            <span>Avg Road Speed</span>
            <strong>{telemetry.avgSpeedKmh} km/h</strong>
          </div>
          <div className="commuter-stat-pill">
            <span>Live Road Alerts</span>
            <strong style={{ color: '#fb7185' }}>{activeAlerts.length}</strong>
          </div>
        </div>
      </section>

      {emergencyMissions.length > 0 && (
        <div
          role="status"
          style={{
            background: 'rgba(56, 189, 248, 0.14)',
            border: '1px solid rgba(56, 189, 248, 0.45)',
            borderRadius: '12px',
            padding: '11px 16px',
            fontSize: '0.84rem',
            color: '#e0f2fe',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <span>
            <strong>Emergency Yield Notice:</strong> {emergencyMissions[0].serviceLabel} (<code>{emergencyMissions[0].unitId}</code>) active from{' '}
            <strong>{emergencyMissions[0].originName}</strong> → <strong>{emergencyMissions[0].destinationName}</strong>. Please yield along blue corridors.
          </span>
          <span className="badge badge-medium">Priority Green-Wave</span>
        </div>
      )}

      {/* Main Split: Live Map + Smart Commute Planner & Citizen Reporting */}
      <div className="dashboard-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <CityPulseMap
            state={state}
            selectedCorridorId={selectedCorridorId}
            onSelectCorridor={onSelectCorridor}
            highlightedRouteNodes={highlightedRouteNodes}
            commuterMode
          />

          {/* Smart Commute & ETA Route Planner */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Compass size={17} color="#2dd4bf" />
                Smart Commute &amp; Alternate Route Finder
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {TRAVEL_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`btn btn-sm ${travelMode === m.id ? 'btn-primary' : ''}`}
                    onClick={() => setTravelMode(m.id)}
                  >
                    {m.id === 'bus' ? <Bus size={13} /> : <Car size={13} />}
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="card-body">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="commuter-from">Start Location</label>
                  <select
                    id="commuter-from"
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
                  <label className="form-label" htmlFor="commuter-to">Destination</label>
                  <select
                    id="commuter-to"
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

              {baseRoute ? (
                <div
                  style={{
                    marginTop: '14px',
                    background: 'rgba(16, 185, 129, 0.09)',
                    border: '1px solid rgba(45, 212, 191, 0.35)',
                    borderRadius: '12px',
                    padding: '13px 15px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Fastest Avoid-Congestion Path • {modeMeta.co2Note}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem', marginTop: '4px', color: '#6ee7b7', fontWeight: 600 }}>
                      {baseRoute.pathNodes
                        .map((id) => state.intersections.find((n) => n.id === id)?.name || id)
                        .join(' → ')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: '#2dd4bf' }}>
                      {adjustedEta} min
                    </div>
                    <span className="badge badge-resolved">Auto-Updated on Map</span>
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: '12px', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                  Choose two different locations to calculate live travel time.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Live Citizen Alerts + Report Issue */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <AlertTriangle size={17} color="#fbbf24" />
                Live Road Alerts Near You
              </div>
              <span className="badge badge-high">{activeAlerts.length} active</span>
            </div>

            <div className="card-body">
              <div className="incident-list">
                {activeAlerts.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '24px 12px', color: '#6ee7b7', fontSize: '0.86rem' }}>
                    All corridors are currently clear of reported incidents!
                  </div>
                ) : (
                  activeAlerts.map((inc) => {
                    const corName =
                      state.corridors.find((c) => c.id === inc.corridorId)?.name || inc.corridorId;
                    const badgeCls =
                      inc.severity === 'critical'
                        ? 'badge-critical'
                        : inc.severity === 'high'
                        ? 'badge-high'
                        : 'badge-medium';

                    return (
                      <div className="incident-item" key={inc.id}>
                        <div className="incident-top">
                          <div>
                            <div className="incident-title">{inc.title}</div>
                            <div style={{ fontSize: '0.75rem', color: '#2dd4bf', marginTop: '2px' }}>
                              {corName} • Est. clear {inc.etaClearMin} min
                            </div>
                          </div>
                          <span className={`badge ${badgeCls}`}>{inc.severity}</span>
                        </div>

                        <div className="incident-desc">{inc.description}</div>

                        <div className="incident-meta">
                          <span>
                            {inc.status === 'dispatched' ? 'Patrol en route' : 'Reported by ' + inc.reportedBy}
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => onConfirmIncident(inc.id)}
                          >
                            <ThumbsUp size={12} /> Confirm ({inc.confirmations || 1})
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Citizen Traffic Post Form */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <PlusCircle size={17} color="#2dd4bf" />
                Post a Traffic Update / Issue
              </div>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                Posted as {authUser?.name || 'Registered User'} ({authUser?.phone || 'verified'})
              </span>
            </div>

            <form className="card-body" onSubmit={handleCitizenSubmit}>
              <div className="form-grid">
                <div className="form-field full">
                  <div
                    style={{
                      padding: '8px 11px',
                      borderRadius: '8px',
                      background: 'rgba(16, 185, 129, 0.08)',
                      border: '1px solid rgba(45, 212, 191, 0.28)',
                      fontSize: '0.77rem',
                      color: '#a7f3d0',
                    }}
                  >
                    Verified Contact: <strong>{authUser?.name}</strong> • {authUser?.phone} • {authUser?.email}
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="citizen-type">Issue Type</label>
                  <select
                    id="citizen-type"
                    className="select"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    {INCIDENT_TYPES.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="citizen-corridor">Road / Corridor</label>
                  <select
                    id="citizen-corridor"
                    className="select"
                    value={corridorId}
                    onChange={(e) => setCorridorId(e.target.value)}
                  >
                    {state.corridors.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="citizen-severity">How Bad Is It?</label>
                  <select
                    id="citizen-severity"
                    className="select"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                  >
                    <option value="low">Simple / Minor (2 min)</option>
                    <option value="medium">Medium / Slow Moving (5 min)</option>
                    <option value="high">High / Major Delay (10 min)</option>
                    <option value="critical">Critical / Accident (10 min)</option>
                  </select>
                </div>

                <div className="form-field full">
                  <label className="form-label" htmlFor="citizen-title">Short Note</label>
                  <input
                    id="citizen-title"
                    className="input"
                    type="text"
                    placeholder="e.g., Waterlogging near Kukkarahalli Gate"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="form-field full">
                  <label className="form-label" htmlFor="citizen-desc">Extra Details</label>
                  <textarea
                    id="citizen-desc"
                    className="textarea"
                    rows={2}
                    placeholder="Share landmark or lane info for other drivers..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Sending...' : 'Send Live Alert'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
