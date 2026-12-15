import React from 'react';
import { Activity, AlertTriangle, Radio, ShieldAlert, Zap } from 'lucide-react';
import { getCorridorCongestionRatio } from '../../shared/trafficEngine.js';

function getCorridorColor(corridor, activeIncidents) {
  if (corridor.greenWave) return '#38bdf8';
  const ratio = getCorridorCongestionRatio(corridor, activeIncidents);
  if (ratio >= 0.65) return '#fb7185';
  if (ratio >= 0.42) return '#fbbf24';
  return '#10b981';
}

export default function CityPulseMap({
  state,
  selectedCorridorId,
  onSelectCorridor,
  onToggleGreenWave,
  highlightedRouteNodes = [],
  commuterMode = false,
}) {
  const activeIncidents = state.incidents.filter((i) => i.status !== 'resolved');
  const emergencyMissions = state.emergencyMissions || [];
  const nodeById = Object.fromEntries(state.intersections.map((n) => [n.id, n]));
  const selectedCorridor =
    state.corridors.find((c) => c.id === selectedCorridorId) || state.corridors[0];

  const emergencyNodeIds = new Set(emergencyMissions.flatMap((m) => m.pathNodes || []));
  const emergencyCorridorIds = new Set(emergencyMissions.flatMap((m) => m.corridorIds || []));

  const isEdgeInRoute = (from, to) => {
    for (let i = 0; i < highlightedRouteNodes.length - 1; i += 1) {
      const a = highlightedRouteNodes[i];
      const b = highlightedRouteNodes[i + 1];
      if ((a === from && b === to) || (a === to && b === from)) return true;
    }
    return false;
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <Radio size={17} color="#2dd4bf" />
          Mysuru, Karnataka — Digital Twin Arterial Map
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          {commuterMode
            ? 'Click any Mysuru road to check live speed & commute advisory'
            : 'Click any corridor to inspect telemetry or trigger Emergency Green-Wave'}
        </div>
      </div>

      <div className="card-body">
        <div className="map-wrapper">
          <div className="map-hud-strip">
            <span>CITY: MYSURU, KARNATAKA (12.2958° N, 76.6394° E)</span>
            <span>9 JUNCTIONS // 12 ARTERIALS</span>
            <span>EMERGENCY PATHS: {emergencyMissions.length}</span>
          </div>

          <svg
            viewBox="0 0 840 540"
            width="100%"
            style={{ display: 'block', minHeight: '340px' }}
            role="img"
            aria-label="Mysuru Karnataka Live Traffic Digital Twin Map"
          >
            <defs>
              <pattern id="cityGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="rgba(45, 212, 191, 0.06)"
                  strokeWidth="1"
                />
                <circle cx="0" cy="0" r="1" fill="rgba(45, 212, 191, 0.22)" />
              </pattern>
              <filter id="neonBloom" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width="840" height="540" fill="url(#cityGrid)" />

            {/* Mysuru Landmark Geography */}
            {/* Kukkarahalli Lake (West Mysuru) */}
            <path
              d="M 42 185 Q 92 162 118 205 Q 134 252 104 294 Q 65 312 36 276 Q 22 228 42 185 Z"
              fill="rgba(56, 189, 248, 0.11)"
              stroke="rgba(56, 189, 248, 0.3)"
              strokeWidth="1.2"
            />
            <text x="76" y="238" textAnchor="middle" fill="rgba(125, 211, 252, 0.55)" fontSize="9.2" fontFamily="JetBrains Mono">
              KUKKARAHALLI
            </text>
            <text x="76" y="250" textAnchor="middle" fill="rgba(125, 211, 252, 0.55)" fontSize="9.2" fontFamily="JetBrains Mono">
              LAKE
            </text>

            {/* Mysuru Palace Heritage Grounds (Central-East of K.R. Circle) */}
            <rect
              x="470"
              y="300"
              width="148"
              height="82"
              rx="12"
              fill="rgba(251, 191, 36, 0.08)"
              stroke="rgba(251, 191, 36, 0.28)"
              strokeDasharray="4 3"
            />
            <text x="544" y="338" textAnchor="middle" fill="rgba(253, 230, 138, 0.6)" fontSize="9.8" fontWeight="600" fontFamily="JetBrains Mono">
              MYSURU PALACE
            </text>
            <text x="544" y="352" textAnchor="middle" fill="rgba(253, 230, 138, 0.42)" fontSize="8.8" fontFamily="JetBrains Mono">
              AMBA VILAS HERITAGE
            </text>

            {/* University of Mysuru / Manasagangotri Green Belt */}
            <rect
              x="222"
              y="156"
              width="146"
              height="74"
              rx="14"
              fill="rgba(16, 185, 129, 0.06)"
              stroke="rgba(16, 185, 129, 0.18)"
            />
            <text x="295" y="196" textAnchor="middle" fill="rgba(110, 231, 183, 0.42)" fontSize="9.4" fontFamily="JetBrains Mono">
              MANASAGANGOTRI
            </text>

            {/* Chamundi Hill Reserve (South-East) */}
            <path
              d="M 730 330 Q 775 310 830 350 L 840 540 L 710 540 Q 705 420 730 330 Z"
              fill="rgba(16, 185, 129, 0.09)"
              stroke="rgba(16, 185, 129, 0.25)"
              strokeWidth="1.2"
            />
            <text x="775" y="472" textAnchor="middle" fill="rgba(110, 231, 183, 0.55)" fontSize="9.5" fontFamily="JetBrains Mono">
              CHAMUNDI
            </text>
            <text x="775" y="485" textAnchor="middle" fill="rgba(110, 231, 183, 0.55)" fontSize="9.5" fontFamily="JetBrains Mono">
              HILL RESERVE
            </text>

            {/* SWR Mysuru Railway Line */}
            <path
              d="M 45 78 L 420 115 L 675 110 L 815 80"
              fill="none"
              stroke="rgba(251, 191, 36, 0.2)"
              strokeWidth="2"
              strokeDasharray="3 6"
            />

            {/* Sector Watermarks */}
            <text x="34" y="40" fill="rgba(159, 176, 200, 0.44)" fontSize="10" fontFamily="JetBrains Mono">
              GOKULAM // KRS RD
            </text>
            <text x="580" y="40" fill="rgba(125, 211, 252, 0.48)" fontSize="10" fontFamily="JetBrains Mono">
              BANNIMANTAP // RING RD
            </text>
            <text x="34" y="516" fill="rgba(159, 176, 200, 0.44)" fontSize="10" fontFamily="JetBrains Mono">
              BOGADI // VIJAYANAGAR
            </text>
            <text x="560" y="516" fill="rgba(110, 231, 183, 0.48)" fontSize="10" fontFamily="JetBrains Mono">
              LALITHA MAHAL // NANJANGUD RD
            </text>

            {/* Corridors */}
            {state.corridors.map((cor) => {
              const fromNode = nodeById[cor.from];
              const toNode = nodeById[cor.to];
              if (!fromNode || !toNode) return null;

              const color = getCorridorColor(cor, activeIncidents);
              const isSelected = cor.id === selectedCorridor?.id;
              const inRoute = isEdgeInRoute(cor.from, cor.to);
              const inEmergencyPath = emergencyCorridorIds.has(cor.id);
              const midX = (fromNode.x + toNode.x) / 2;
              const midY = (fromNode.y + toNode.y) / 2;
              const corIncidents = activeIncidents.filter((inc) => inc.corridorId === cor.id);
              const durSec = `${Math.max(1.2, 4.4 - cor.currentSpeedKmh / 16).toFixed(2)}s`;

              return (
                <g
                  key={cor.id}
                  onClick={() => onSelectCorridor(cor.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke="#0d1624"
                    strokeWidth={isSelected || inEmergencyPath ? 22 : 16}
                    strokeLinecap="round"
                  />

                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={color}
                    strokeWidth={cor.greenWave || inEmergencyPath || isSelected ? 11 : 6.5}
                    strokeLinecap="round"
                    opacity={inEmergencyPath ? 0.42 : 0.28}
                    filter="url(#neonBloom)"
                  />

                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={color}
                    strokeWidth={cor.greenWave || inEmergencyPath || inRoute ? 6.8 : isSelected ? 5.5 : 4.2}
                    strokeLinecap="round"
                  />

                  <circle r={cor.greenWave || inEmergencyPath ? 4.2 : 3.2} fill="#ffffff" filter="url(#neonBloom)">
                    <animateMotion
                      dur={durSec}
                      repeatCount="indefinite"
                      path={`M ${fromNode.x} ${fromNode.y} L ${toNode.x} ${toNode.y}`}
                    />
                  </circle>
                  <circle r="2.6" fill={color} opacity="0.95">
                    <animateMotion
                      dur={durSec}
                      begin="0.9s"
                      repeatCount="indefinite"
                      path={`M ${toNode.x} ${toNode.y} L ${fromNode.x} ${fromNode.y}`}
                    />
                  </circle>

                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x="-30"
                      y="-12"
                      width="60"
                      height="24"
                      rx="7"
                      fill={isSelected ? '#152538' : '#08101a'}
                      stroke={inEmergencyPath ? '#38bdf8' : isSelected ? '#2dd4bf' : color}
                      strokeWidth={isSelected || inEmergencyPath ? 1.9 : 1.2}
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="JetBrains Mono"
                    >
                      {cor.currentSpeedKmh} km/h
                    </text>

                    {corIncidents.length > 0 && (
                      <g transform="translate(30, -14)">
                        <circle r="10" fill="none" stroke="#fb7185" strokeWidth="1.5" opacity="0.7">
                          <animate attributeName="r" from="9" to="19" dur="1.5s" repeatCount="indefinite" />
                          <animate attributeName="opacity" from="0.8" to="0" dur="1.5s" repeatCount="indefinite" />
                        </circle>
                        <circle r="9.5" fill="#fb7185" stroke="#070b10" strokeWidth="2" />
                        <text
                          x="0"
                          y="3.5"
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="10"
                          fontWeight="700"
                          fontFamily="Inter"
                        >
                          !
                        </text>
                      </g>
                    )}
                  </g>
                </g>
              );
            })}

            {/* Intersections */}
            {state.intersections.map((node) => {
              const totalQueue = node.queueNS + node.queueEW;
              const isHighQueue = totalQueue >= 48;
              const inRoute = highlightedRouteNodes.includes(node.id);
              const inEmergency = emergencyNodeIds.has(node.id);
              const nsGreen = node.phase === 'NS_GREEN';

              return (
                <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                  {(inRoute || inEmergency) && (
                    <circle
                      r="33"
                      fill="none"
                      stroke={inEmergency ? '#38bdf8' : '#2dd4bf'}
                      strokeWidth="2.5"
                      strokeDasharray="4 3"
                    />
                  )}
                  <circle
                    r="24"
                    fill="#08111c"
                    stroke={inEmergency ? '#38bdf8' : isHighQueue ? '#fb7185' : node.smartMode ? '#2dd4bf' : '#64748b'}
                    strokeWidth="2.2"
                    filter={node.smartMode || inEmergency ? 'url(#neonBloom)' : undefined}
                  />

                  <rect
                    x="-4"
                    y="-16"
                    width="8"
                    height="8"
                    rx="2"
                    fill={nsGreen ? '#10b981' : '#fb7185'}
                  />
                  <rect
                    x="8"
                    y="-4"
                    width="8"
                    height="8"
                    rx="2"
                    fill={nsGreen ? '#fb7185' : '#10b981'}
                  />

                  <text
                    x="-4"
                    y="6"
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="JetBrains Mono"
                  >
                    {node.countdown}s
                  </text>

                  <rect
                    x="-78"
                    y="29"
                    width="156"
                    height="21"
                    rx="6"
                    fill="rgba(7, 11, 16, 0.92)"
                    stroke={inEmergency ? 'rgba(56, 189, 248, 0.55)' : 'rgba(45, 212, 191, 0.28)'}
                  />
                  <text
                    x="0"
                    y="42.5"
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="9.5"
                    fontWeight="500"
                    fontFamily="Inter"
                  >
                    {node.name} ({totalQueue}v)
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="map-legend">
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#10b981', color: '#10b981' }} /> Optimal Flow
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#fbbf24', color: '#fbbf24' }} /> Moderate Load
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#fb7185', color: '#fb7185' }} /> Severe Bottleneck
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#38bdf8', color: '#38bdf8' }} /> Emergency Green-Wave
          </span>
          <span className="legend-item" style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)' }}>
            <AlertTriangle size={13} color="#fb7185" /> {activeIncidents.length} active incident(s)
          </span>
        </div>

        {/* Selected Corridor Inspector */}
        {selectedCorridor && (
          <div className="inspector-bar">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-medium">{selectedCorridor.id}</span>
                <strong style={{ fontSize: '0.95rem' }}>{selectedCorridor.name}</strong>
                {selectedCorridor.greenWave && (
                  <span className="badge badge-resolved">
                    <Zap size={11} /> Green-Wave Active
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <span>
                  <Activity size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Speed: <strong>{selectedCorridor.currentSpeedKmh}</strong> / {selectedCorridor.freeFlowKmh} km/h
                </span>
                <span>
                  Volume: <strong>{selectedCorridor.volumeVehHr}</strong> / {selectedCorridor.capacityVehHr} veh/hr
                </span>
                <span>
                  Congestion:{' '}
                  <strong>{Math.round(getCorridorCongestionRatio(selectedCorridor, activeIncidents) * 100)}%</strong>
                </span>
              </div>
            </div>

            {commuterMode ? (
              (() => {
                const ratio = getCorridorCongestionRatio(selectedCorridor, activeIncidents);
                const advice = selectedCorridor.greenWave
                  ? { cls: 'badge-medium', text: 'Emergency Priority Active — Expect Signal Holds' }
                  : ratio >= 0.65
                  ? { cls: 'badge-critical', text: 'Heavy Congestion — Use Alternate Route' }
                  : ratio >= 0.42
                  ? { cls: 'badge-high', text: 'Moderate Traffic — Allow +5 min' }
                  : { cls: 'badge-resolved', text: 'Clear Flow — Recommended Route' };
                return <span className={`badge ${advice.cls}`}>{advice.text}</span>;
              })()
            ) : (
              <button
                type="button"
                className={`btn ${selectedCorridor.greenWave ? 'btn-danger' : 'btn-emerald'}`}
                onClick={() => onToggleGreenWave(selectedCorridor.id)}
              >
                <ShieldAlert size={15} />
                {selectedCorridor.greenWave ? 'Release Green-Wave' : 'Trigger Emergency Green-Wave'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
