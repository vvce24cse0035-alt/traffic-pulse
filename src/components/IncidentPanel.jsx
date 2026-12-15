import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, PlusCircle, Siren, Truck } from 'lucide-react';
import { INCIDENT_TYPES } from '../../shared/trafficEngine.js';

export default function IncidentPanel({
  incidents,
  corridors,
  onCreateIncident,
  onUpdateStatus,
}) {
  const [filter, setFilter] = useState('all');
  const [type, setType] = useState('bottleneck');
  const [corridorId, setCorridorId] = useState(corridors[0]?.id || 'COR-C1');
  const [severity, setSeverity] = useState('high');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filtered = incidents.filter((inc) => (filter === 'all' ? true : inc.status === filter));

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreateIncident({
        type,
        corridorId,
        severity,
        title: title.trim() || undefined,
        description: description.trim() || undefined,
        reportedBy: 'Citizen & Ops Portal',
      });
      setTitle('');
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Live Incident Triage Feed */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Siren size={17} color="#fb7185" />
            Incident Triage Feed
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {['all', 'active', 'dispatched', 'resolved'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`btn btn-sm ${filter === tab ? 'btn-primary' : ''}`}
                onClick={() => setFilter(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="card-body">
          <div className="incident-list">
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                No incidents matching "{filter}" filter.
              </div>
            ) : (
              filtered.map((inc) => {
                const corridorName =
                  corridors.find((c) => c.id === inc.corridorId)?.name || inc.corridorId;
                const badgeClass =
                  inc.status === 'resolved'
                    ? 'badge-resolved'
                    : inc.severity === 'critical'
                    ? 'badge-critical'
                    : inc.severity === 'high'
                    ? 'badge-high'
                    : 'badge-medium';

                return (
                  <div className="incident-item" key={inc.id}>
                    <div className="incident-top">
                      <div>
                        <div className="incident-title">{inc.title}</div>
                        <div style={{ fontSize: '0.75rem', color: '#2dd4bf', fontWeight: 500, marginTop: '2px' }}>
                          {corridorName} • {inc.reportedBy}
                        </div>
                      </div>
                      <span className={`badge ${badgeClass}`}>
                        {inc.status === 'resolved' ? 'Resolved' : inc.severity}
                      </span>
                    </div>

                    <div className="incident-desc">{inc.description}</div>

                    <div className="incident-meta">
                      <span>
                        ID: <code>{inc.id}</code> • Status:{' '}
                        <strong style={{ color: 'var(--text-primary)' }}>{inc.status}</strong>
                        {inc.status !== 'resolved' && ` • Est. clear ${inc.etaClearMin}m`}
                      </span>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        {inc.status === 'active' && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => onUpdateStatus(inc.id, 'dispatched')}
                          >
                            <Truck size={12} /> Dispatch
                          </button>
                        )}
                        {inc.status !== 'resolved' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-emerald"
                            onClick={() => onUpdateStatus(inc.id, 'resolved')}
                          >
                            <CheckCircle2 size={12} /> Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Citizen & Operator Incident Reporting Form */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <PlusCircle size={17} color="#2dd4bf" />
            Report Traffic Issue
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            Updates city pulse & Prometheus telemetry
          </span>
        </div>

        <form className="card-body" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="incident-type">Issue Type</label>
              <select
                id="incident-type"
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
              <label className="form-label" htmlFor="incident-corridor">Affected Corridor</label>
              <select
                id="incident-corridor"
                className="select"
                value={corridorId}
                onChange={(e) => setCorridorId(e.target.value)}
              >
                {corridors.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="incident-severity">Severity</label>
              <select
                id="incident-severity"
                className="select"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                <option value="critical">Critical / Accident (10 min)</option>
                <option value="high">High (10 min)</option>
                <option value="medium">Medium (5 min)</option>
                <option value="low">Simple / Minor (2 min)</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="incident-title">Headline</label>
              <input
                id="incident-title"
                className="input"
                type="text"
                placeholder="e.g., Bus breakdown near Tech Park"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-field full">
              <label className="form-label" htmlFor="incident-desc">Details</label>
              <textarea
                id="incident-desc"
                className="textarea"
                rows={2}
                placeholder="Describe lanes blocked, hazard details, or signal fault..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <AlertCircle size={13} /> Dispatches immediately to grid telemetry
            </span>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Broadcast Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
