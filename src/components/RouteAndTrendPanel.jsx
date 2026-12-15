import React, { useMemo, useState } from 'react';
import { ArrowRight, Compass, Gauge, TrendingUp } from 'lucide-react';
import {
  HOURLY_TREND_BASELINE,
  computeBestRoute,
  getCorridorCongestionRatio,
} from '../../shared/trafficEngine.js';

export default function RouteAndTrendPanel({ state, onHighlightRoute }) {
  const [originId, setOriginId] = useState('INT-01');
  const [destinationId, setDestinationId] = useState('INT-09');

  const route = useMemo(
    () => computeBestRoute(state, originId, destinationId),
    [state, originId, destinationId]
  );

  const activeIncidents = state.incidents.filter((i) => i.status !== 'resolved');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="split-2">
        {/* Smart Route Advisor */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Compass size={17} color="#2dd4bf" />
              Lowest-Congestion Route Advisor
            </div>
            <span className="badge badge-medium">Dijkstra Live Weights</span>
          </div>

          <div className="card-body">
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="route-from">Origin Intersection</label>
                <select
                  id="route-from"
                  className="select"
                  value={originId}
                  onChange={(e) => setOriginId(e.target.value)}
                >
                  {state.intersections.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name} ({n.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="route-to">Destination Intersection</label>
                <select
                  id="route-to"
                  className="select"
                  value={destinationId}
                  onChange={(e) => setDestinationId(e.target.value)}
                >
                  {state.intersections.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name} ({n.id})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {route ? (
              <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div
                  style={{
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(45, 212, 191, 0.35)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Recommended Path ({route.segments.length} segments)
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem', marginTop: '4px', color: '#6ee7b7', fontWeight: 600 }}>
                      {route.pathNodes.join(' → ')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700, color: '#2dd4bf' }}>
                      {route.totalEtaMin} min
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      style={{ marginTop: '4px' }}
                      onClick={() => onHighlightRoute(route.pathNodes)}
                    >
                      Highlight on Map <ArrowRight size={12} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {route.segments.map((seg) => (
                    <div
                      key={seg.corridorId}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.8rem',
                        padding: '7px 10px',
                        borderRadius: '8px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(148, 163, 184, 0.12)',
                      }}
                    >
                      <span>{seg.corridorName}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                        {seg.speedKmh} km/h • {seg.etaMin} min
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ marginTop: '14px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Select two different intersections to compute the fastest route.
              </div>
            )}
          </div>
        </div>

        {/* Hourly Pulse Trend Chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <TrendingUp size={17} color="#10b981" />
              24h City Pulse & Avg Speed Trend
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Peak gridlock window: 18:00
            </span>
          </div>

          <div className="card-body">
            <svg viewBox="0 0 520 220" width="100%" role="img" aria-label="Hourly traffic pulse chart">
              {[25, 50, 75, 100].map((val) => {
                const y = 185 - val * 1.5;
                return (
                  <g key={val}>
                    <line x1="36" y1={y} x2="500" y2={y} stroke="rgba(148, 163, 184, 0.14)" />
                    <text x="6" y={y + 4} fill="#64748b" fontSize="10" fontFamily="JetBrains Mono">
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Pulse Score Polyline */}
              <polyline
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={HOURLY_TREND_BASELINE.map((pt, idx) => {
                  const x = 56 + idx * 62;
                  const y = 185 - pt.pulse * 1.5;
                  return `${x},${y}`;
                }).join(' ')}
              />

              {/* Avg Speed Polyline */}
              <polyline
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2.2"
                strokeDasharray="5 4"
                points={HOURLY_TREND_BASELINE.map((pt, idx) => {
                  const x = 56 + idx * 62;
                  const y = 185 - pt.avgSpeed * 1.5;
                  return `${x},${y}`;
                }).join(' ')}
              />

              {HOURLY_TREND_BASELINE.map((pt, idx) => {
                const x = 56 + idx * 62;
                const y = 185 - pt.pulse * 1.5;
                return (
                  <g key={pt.hour}>
                    <circle cx={x} cy={y} r="4.5" fill="#070b10" stroke="#2dd4bf" strokeWidth="2.5" />
                    <text x={x} y="206" textAnchor="middle" fill="#9fb0c8" fontSize="10" fontFamily="JetBrains Mono">
                      {pt.hour}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="map-legend" style={{ marginTop: '6px' }}>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: '#2dd4bf' }} /> City Pulse Index (0–100)
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: '#fbbf24' }} /> Avg Corridor Speed (km/h)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Arterial Telemetry Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Gauge size={17} color="#fbbf24" />
            Arterial Corridor Telemetry
          </div>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            {state.corridors.length} monitored city corridors
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Corridor ID</th>
                <th>Name</th>
                <th>Live Speed</th>
                <th>Free Flow</th>
                <th>Volume / Capacity</th>
                <th>Congestion</th>
                <th>Priority Mode</th>
              </tr>
            </thead>
            <tbody>
              {state.corridors.map((cor) => {
                const ratio = Math.round(getCorridorCongestionRatio(cor, activeIncidents) * 100);
                const badgeClass =
                  ratio >= 65 ? 'badge-critical' : ratio >= 42 ? 'badge-high' : 'badge-resolved';
                return (
                  <tr key={cor.id}>
                    <td>
                      <code>{cor.id}</code>
                    </td>
                    <td>{cor.name}</td>
                    <td>
                      <strong>{cor.currentSpeedKmh} km/h</strong>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{cor.freeFlowKmh} km/h</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                      {cor.volumeVehHr} / {cor.capacityVehHr}
                    </td>
                    <td>
                      <span className={`badge ${badgeClass}`}>{ratio}%</span>
                    </td>
                    <td>
                      {cor.greenWave ? (
                        <span className="badge badge-resolved">Green-Wave</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Standard</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
