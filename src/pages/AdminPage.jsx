import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  Compass,
  Cpu,
  Flame,
  GitBranch,
  Gauge,
  Leaf,
  LogOut,
  MapPin,
  QrCode,
  RotateCcw,
  Shield,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useTrafficPulse } from '../hooks/useTrafficPulse.js';
import AuthPortal from '../components/AuthPortal.jsx';
import CityPulseMap from '../components/CityPulseMap.jsx';
import IncidentPanel from '../components/IncidentPanel.jsx';
import RouteAndTrendPanel from '../components/RouteAndTrendPanel.jsx';
import DevOpsPipelineView from '../components/DevOpsPipelineView.jsx';
import EmergencyCorridorPanel from '../components/EmergencyCorridorPanel.jsx';
import QrShareModal from '../components/QrShareModal.jsx';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('command');
  const [qrOpen, setQrOpen] = useState(false);
  const {
    authUser,
    authLoading,
    handleLogout,
    state,
    telemetry,
    totalThroughput,
    apiConnected,
    toast,
    notify,
    selectedCorridorId,
    setSelectedCorridorId,
    highlightedRouteNodes,
    setHighlightedRouteNodes,
    handleRebalanceSignals,
    handleRushHour,
    handleResetGrid,
    handleToggleGreenWave,
    handleCreateIncident,
    handleUpdateIncidentStatus,
    handleToggleAutopilot,
    handleCreateEmergencyPath,
    handleClearEmergencyPath,
  } = useTrafficPulse();

  useEffect(() => {
    if (!authLoading && authUser && authUser.role !== 'admin') {
      window.location.replace('/');
    }
  }, [authLoading, authUser]);

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#9fb0c8' }}>
        Verifying Admin session...
      </div>
    );
  }

  if (!authUser || authUser.role !== 'admin') {
    return (
      <AuthPortal
        subtitle="Enter Traffic Admin credentials to open the Admin Console (User credentials open the User Portal)"
        onAuthenticated={(_user, redirectTo) => {
          window.location.href = redirectTo || '/admin';
        }}
      />
    );
  }

  const pulseColor =
    telemetry.pulseScore >= 78
      ? '#10b981'
      : telemetry.pulseScore >= 58
      ? '#fbbf24'
      : '#fb7185';

  const gaugeRadius = 33;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeDashOffset =
    gaugeCircumference - (telemetry.pulseScore / 100) * gaugeCircumference;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">
              <Activity size={21} />
            </div>
            <div>
              <div className="brand-title">
                Traffic Pulse Admin
                <span className="live-pill">
                  <span className="live-dot" />
                  {apiConnected ? 'API LIVE' : 'SIM LIVE'}
                </span>
              </div>
              <div className="brand-sub">
                Mysuru Traffic Control Center • Autonomous Signal Ops &amp; DevOps
              </div>
            </div>
          </div>

          <nav className="nav-tabs" aria-label="Admin sections">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'command' ? 'active' : ''}`}
              onClick={() => setActiveTab('command')}
            >
              <MapPin size={15} /> Live Command Map
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'routes' ? 'active' : ''}`}
              onClick={() => setActiveTab('routes')}
            >
              <Compass size={15} /> Corridors &amp; Route Advisor
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'devops' ? 'active' : ''}`}
              onClick={() => setActiveTab('devops')}
            >
              <GitBranch size={15} /> DevOps &amp; CI/CD Pipeline
            </button>
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className={`btn ${state.autopilotEnabled !== false ? 'btn-emerald' : 'btn-amber'}`}
              onClick={handleToggleAutopilot}
            >
              <Bot size={15} />
              {state.autopilotEnabled !== false ? 'Autopilot: AUTO ON' : 'Autopilot: PAUSED'}
            </button>
            <button type="button" className="btn btn-amber" onClick={handleRushHour}>
              <Flame size={15} /> Rush Hour Surge
            </button>
            <button type="button" className="btn" onClick={handleResetGrid} title="Reset baseline">
              <RotateCcw size={14} /> Reset
            </button>
            <button type="button" className="btn btn-primary" onClick={handleRebalanceSignals}>
              <Cpu size={15} /> AI Signal Rebalance
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setQrOpen(true)}>
              <QrCode size={13} color="#2dd4bf" /> QR Code
            </button>
            <span className="badge badge-medium">
              <Shield size={12} /> {authUser.name}
            </span>
            <button type="button" className="btn btn-sm" onClick={handleLogout}>
              <LogOut size={13} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {toast && (
          <div
            role="status"
            style={{
              background: 'linear-gradient(90deg, rgba(45, 212, 191, 0.16), rgba(251, 191, 36, 0.14))',
              border: '1px solid rgba(45, 212, 191, 0.45)',
              color: '#ccfbf1',
              padding: '10px 16px',
              borderRadius: '11px',
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
            }}
          >
            <ShieldCheck size={16} color="#2dd4bf" /> {toast}
          </div>
        )}

        <section className="hero-telemetry" aria-label="City Traffic Telemetry">
          <div className="pulse-hero-card">
            <div className="pulse-hero-top">
              <svg width="82" height="82" viewBox="0 0 82 82" aria-hidden="true">
                <defs>
                  <linearGradient id="pulseRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2dd4bf" />
                    <stop offset="100%" stopColor={pulseColor} />
                  </linearGradient>
                </defs>
                <circle
                  cx="41"
                  cy="41"
                  r={gaugeRadius}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.16)"
                  strokeWidth="7"
                />
                <circle
                  cx="41"
                  cy="41"
                  r={gaugeRadius}
                  fill="none"
                  stroke="url(#pulseRingGrad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={gaugeCircumference}
                  strokeDashoffset={gaugeDashOffset}
                  transform="rotate(-90 41 41)"
                  style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />
                <text
                  x="41"
                  y="46"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontFamily="Space Grotesk"
                  fontWeight="700"
                  fontSize="19"
                >
                  {telemetry.pulseScore}
                </text>
              </svg>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', color: '#5eead4' }}>
                  CITY PULSE INDEX
                </span>
                <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.16rem', color: pulseColor }}>
                  {telemetry.statusLabel}
                </strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Throughput: <strong>{totalThroughput.toLocaleString()}</strong> veh/hr
                </span>
              </div>
            </div>

            <div className="pulse-wave-strip">
              <svg width="215" height="32" viewBox="0 0 215 32" aria-hidden="true">
                <path
                  d="M0 18 L28 18 L38 18 L46 6 L54 27 L62 12 L70 18 L112 18 L120 18 L128 5 L136 28 L144 11 L152 18 L215 18"
                  fill="none"
                  stroke={pulseColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="pulse-wave-anim"
                />
              </svg>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#9fb0c8' }}>
                {telemetry.smartIntersectionsCount}/9 AI NODES
              </span>
            </div>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Active Incidents</span>
                <div className="kpi-icon-orb" style={{ background: 'rgba(251, 113, 133, 0.16)', color: '#fb7185' }}>
                  <AlertTriangle size={16} />
                </div>
              </div>
              <div className="kpi-value">{telemetry.activeIncidentsCount}</div>
              <div className="kpi-bar-track">
                <div
                  className="kpi-bar-fill"
                  style={{ width: `${Math.min(100, telemetry.activeIncidentsCount * 22)}%`, background: '#fb7185' }}
                />
              </div>
              <div className="kpi-meta">{telemetry.criticalIncidentsCount} critical priority</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Avg Arterial Speed</span>
                <div className="kpi-icon-orb" style={{ background: 'rgba(56, 189, 248, 0.16)', color: '#38bdf8' }}>
                  <Gauge size={16} />
                </div>
              </div>
              <div className="kpi-value">{telemetry.avgSpeedKmh} km/h</div>
              <div className="kpi-bar-track">
                <div
                  className="kpi-bar-fill"
                  style={{ width: `${Math.min(100, Math.round((telemetry.avgSpeedKmh / 60) * 100))}%`, background: '#38bdf8' }}
                />
              </div>
              <div className="kpi-meta">Avg delay {telemetry.avgDelayMin} min/junction</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Green-Wave Priority</span>
                <div className="kpi-icon-orb" style={{ background: 'rgba(45, 212, 191, 0.16)', color: '#2dd4bf' }}>
                  <Zap size={16} />
                </div>
              </div>
              <div className="kpi-value">{telemetry.greenWaveCount}</div>
              <div className="kpi-bar-track">
                <div
                  className="kpi-bar-fill"
                  style={{ width: `${Math.min(100, Math.max(12, telemetry.greenWaveCount * 33))}%`, background: '#2dd4bf' }}
                />
              </div>
              <div className="kpi-meta">Emergency corridor overrides</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Idle CO₂ Estimate</span>
                <div className="kpi-icon-orb" style={{ background: 'rgba(251, 191, 36, 0.16)', color: '#fbbf24' }}>
                  <Leaf size={16} />
                </div>
              </div>
              <div className="kpi-value">{telemetry.estimatedIdleCo2KgHr} kg/h</div>
              <div className="kpi-bar-track">
                <div
                  className="kpi-bar-fill"
                  style={{ width: `${Math.min(100, Math.round((telemetry.estimatedIdleCo2KgHr / 900) * 100))}%`, background: '#fbbf24' }}
                />
              </div>
              <div className="kpi-meta">Avg queue {telemetry.avgQueueVehicles} veh/node</div>
            </div>
          </div>
        </section>

        {activeTab === 'command' && (
          <>
            <div className="dashboard-grid">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <CityPulseMap
                  state={state}
                  selectedCorridorId={selectedCorridorId}
                  onSelectCorridor={setSelectedCorridorId}
                  onToggleGreenWave={handleToggleGreenWave}
                  highlightedRouteNodes={highlightedRouteNodes}
                />
                <EmergencyCorridorPanel
                  state={state}
                  onCreateEmergencyPath={handleCreateEmergencyPath}
                  onClearEmergencyPath={handleClearEmergencyPath}
                />
              </div>
              <IncidentPanel
                incidents={state.incidents}
                corridors={state.corridors}
                onCreateIncident={handleCreateIncident}
                onUpdateStatus={handleUpdateIncidentStatus}
              />
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <Bot size={17} color="#2dd4bf" />
                  Autonomous Self-Healing Decision Stream
                </div>
                <span className="badge badge-resolved">
                  {state.autopilotEnabled !== false ? 'Fully Automatic • Zero Manual Input' : 'Manual Mode'}
                </span>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(state.aiLog || []).map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '8px 12px',
                      borderRadius: '9px',
                      background: 'rgba(14, 21, 32, 0.72)',
                      border: '1px solid rgba(148, 163, 184, 0.14)',
                      fontSize: '0.8rem',
                    }}
                  >
                    <span style={{ color: '#e2e8f0' }}>{item.message}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.71rem', color: '#64748b', whiteSpace: 'nowrap' }}>
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === 'routes' && (
          <RouteAndTrendPanel
            state={state}
            onHighlightRoute={(nodes) => {
              setHighlightedRouteNodes(nodes);
              setActiveTab('command');
              notify(`Highlighted route ${nodes.join(' → ')} on Live Command Map.`);
            }}
          />
        )}

        {activeTab === 'devops' && (
          <DevOpsPipelineView state={state} apiConnected={apiConnected} />
        )}
      </main>
      <QrShareModal open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}
