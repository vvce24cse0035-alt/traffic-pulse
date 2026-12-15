import { useEffect, useMemo, useState } from 'react';
import {
  advanceSimulationTick,
  clearEmergencyPath,
  computeTelemetry,
  confirmIncident,
  createEmergencyPath,
  createIncident,
  createInitialState,
  rebalanceAllSignals,
  toggleAutopilot,
  toggleGreenWave,
  triggerRushHour,
  updateIncidentStatus,
} from '../../shared/trafficEngine.js';

/**
 * Shared live telemetry, authentication session, simulation fallback,
 * and API action hook used by UserPage and AdminPage.
 */
export function useTrafficPulse() {
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [state, setState] = useState(() => createInitialState());
  const [selectedCorridorId, setSelectedCorridorId] = useState('COR-C1');
  const [highlightedRouteNodes, setHighlightedRouteNodes] = useState([]);
  const [apiConnected, setApiConnected] = useState(false);
  const [toast, setToast] = useState('');

  const telemetry = useMemo(() => computeTelemetry(state), [state]);
  const totalThroughput = useMemo(
    () => state.corridors.reduce((sum, c) => sum + c.volumeVehHr, 0),
    [state.corridors]
  );

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  }

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) setAuthUser(data.user);
        } else if (!cancelled) {
          setAuthUser(null);
        }
      } catch {
        if (!cancelled) setAuthUser(null);
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    }

    checkSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function syncFromServer() {
      try {
        const res = await fetch('/api/state', { credentials: 'include' });
        if (!res.ok) throw new Error('API offline');
        const data = await res.json();
        if (!cancelled) {
          setState(data);
          setApiConnected(true);
        }
      } catch {
        if (!cancelled) {
          setApiConnected(false);
        }
      }
    }

    syncFromServer();
    const timer = setInterval(() => {
      if (apiConnected) {
        syncFromServer();
      } else {
        setState((prev) => advanceSimulationTick(prev));
      }
    }, 3000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [apiConnected]);

  async function postAction(url, options, fallbackUpdater, successMsg) {
    if (apiConnected) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          credentials: 'include',
          ...options,
        });
        if (res.ok) {
          const data = await res.json();
          if (data.state) setState(data.state);
          if (successMsg) notify(successMsg);
          return data;
        }
        const errData = await res.json().catch(() => ({}));
        if (errData.error) notify(errData.error);
        return null;
      } catch {
        // Fallback to local simulation state
      }
    }
    setState((prev) => fallbackUpdater(prev));
    if (successMsg) notify(successMsg);
    return null;
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // Ignore network errors on logout
    }
    setAuthUser(null);
    window.location.href = '/';
  };

  const handleRebalanceSignals = () =>
    postAction(
      '/api/signals/rebalance',
      {},
      rebalanceAllSignals,
      'AI signal cycle rebalance pushed to all 9 intersections.'
    );

  const handleRushHour = () =>
    postAction(
      '/api/simulate/rush-hour',
      {},
      triggerRushHour,
      'Rush-hour congestion surge injected across Mysuru arterials.'
    );

  const handleResetGrid = async () => {
    await postAction(
      '/api/simulate/reset',
      {},
      () => createInitialState(),
      'Mysuru traffic grid reset to baseline telemetry.'
    );
    setHighlightedRouteNodes([]);
  };

  const handleToggleGreenWave = (corridorId) =>
    postAction(
      `/api/corridors/${corridorId}/green-wave`,
      {},
      (prev) => toggleGreenWave(prev, corridorId),
      `Updated Emergency Green-Wave priority on ${corridorId}.`
    );

  const handleCreateIncident = async (payload) => {
    const data = await postAction(
      '/api/incidents',
      {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      (prev) => createIncident(prev, payload).state,
      null
    );
    if (data?.incident) {
      setSelectedCorridorId(payload.corridorId);
      notify(`Post ${data.incident.id} published to Mysuru Traffic Pulse.`);
    }
  };

  const handleUpdateIncidentStatus = (id, status) =>
    postAction(
      `/api/incidents/${id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      },
      (prev) => updateIncidentStatus(prev, id, status),
      `Incident ${id} marked ${status}.`
    );

  const handleConfirmIncident = (id) =>
    postAction(
      `/api/incidents/${id}/confirm`,
      {},
      (prev) => confirmIncident(prev, id),
      `Confirmed road alert ${id}. Thank you for updating commuters!`
    );

  const handleToggleAutopilot = () => {
    const nextEnabled = state.autopilotEnabled === false;
    return postAction(
      '/api/autopilot/toggle',
      {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: nextEnabled }),
      },
      (prev) => toggleAutopilot(prev, nextEnabled),
      nextEnabled
        ? 'Autonomous Autopilot enabled — zero manual intervention needed.'
        : 'Autonomous Autopilot paused.'
    );
  };

  const handleCreateEmergencyPath = async (payload) => {
    const data = await postAction(
      '/api/emergency-corridors',
      {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      (prev) => createEmergencyPath(prev, payload)?.state || prev,
      null
    );
    if (data?.mission) {
      notify(
        `Emergency corridor ${data.mission.id} cleared: ${data.mission.originName} → ${data.mission.destinationName}`
      );
    }
  };

  const handleClearEmergencyPath = (missionId) =>
    postAction(
      `/api/emergency-corridors/${missionId}`,
      { method: 'DELETE' },
      (prev) => clearEmergencyPath(prev, missionId),
      `Completed emergency corridor ${missionId}.`
    );

  return {
    authUser,
    authLoading,
    setAuthUser,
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
    handleConfirmIncident,
    handleToggleAutopilot,
    handleCreateEmergencyPath,
    handleClearEmergencyPath,
  };
}
