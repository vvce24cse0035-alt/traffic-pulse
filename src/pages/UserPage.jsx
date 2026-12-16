import React, { useEffect, useState } from 'react';
import { Activity, LogOut, QrCode, ShieldCheck, User } from 'lucide-react';
import { useTrafficPulse } from '../hooks/useTrafficPulse.js';
import AuthPortal from '../components/AuthPortal.jsx';
import CommuterPortal from '../components/CommuterPortal.jsx';
import QrShareModal from '../components/QrShareModal.jsx';

export default function UserPage() {
  const [qrOpen, setQrOpen] = useState(false);
  const {
    authUser,
    authLoading,
    handleLogout,
    state,
    telemetry,
    apiConnected,
    toast,
    notify,
    selectedCorridorId,
    setSelectedCorridorId,
    highlightedRouteNodes,
    setHighlightedRouteNodes,
    handleCreateIncident,
    handleConfirmIncident,
  } = useTrafficPulse();

  useEffect(() => {
    if (!authLoading && authUser?.role === 'admin') {
      window.location.replace('/admin');
    }
  }, [authLoading, authUser]);

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#9fb0c8' }}>
        Verifying session...
      </div>
    );
  }

  if (!authUser) {
    return (
      <AuthPortal
        subtitle="Sign in with your User or Admin credentials, or register as a Mysuru commuter"
        onAuthenticated={(_user, redirectTo) => {
          window.location.href = redirectTo || '/';
        }}
      />
    );
  }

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
                Traffic Pulse
                <span className="live-pill">
                  <span className="live-dot" />
                  {apiConnected ? 'API LIVE' : 'SIM LIVE'}
                </span>
              </div>
              <div className="brand-sub">
                Mysuru Public Commuter Portal • Live Road Pulse &amp; Smart Routing
              </div>
            </div>
          </div>

          <div className="topbar-actions">
            <button type="button" className="btn btn-sm" onClick={() => setQrOpen(true)}>
              <QrCode size={13} color="#2dd4bf" /> QR Code
            </button>
            <span className="badge badge-resolved">
              <User size={12} /> {authUser.name} ({authUser.phone})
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

        <CommuterPortal
          authUser={authUser}
          state={state}
          telemetry={telemetry}
          selectedCorridorId={selectedCorridorId}
          onSelectCorridor={setSelectedCorridorId}
          highlightedRouteNodes={highlightedRouteNodes}
          onHighlightRoute={(nodes, silent) => {
            setHighlightedRouteNodes(nodes);
            if (!silent) {
              notify('Best alternate route highlighted on the live map.');
            }
          }}
          onCreateIncident={handleCreateIncident}
          onConfirmIncident={handleConfirmIncident}
        />
      </main>
      <QrShareModal open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}
