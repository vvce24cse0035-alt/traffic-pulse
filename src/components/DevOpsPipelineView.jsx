import React, { useEffect, useState } from 'react';
import { Activity, Box, CheckCircle2, GitBranch, RefreshCw, Server, ShieldCheck } from 'lucide-react';
import { formatPrometheusMetrics } from '../../shared/trafficEngine.js';

const PIPELINE_STAGES = [
  {
    step: 'STAGE 01',
    name: 'Source & Trigger',
    tool: 'Git + GitHub Actions',
    file: '.github/workflows/ci-cd.yml',
    desc: 'Push/PR triggers automated CI checks and webhook notifications to Jenkins.',
  },
  {
    step: 'STAGE 02',
    name: 'CI Orchestrator',
    tool: 'Jenkins Declarative',
    file: 'Jenkinsfile',
    desc: 'Runs multi-stage pipeline with workspace hygiene, artifact archival, and gates.',
  },
  {
    step: 'STAGE 03',
    name: 'SAST & Quality Gate',
    tool: 'ESLint + SonarQube',
    file: 'sonar-project.properties',
    desc: 'Static code analysis, security hotspot detection, and quality-gate enforcement.',
  },
  {
    step: 'STAGE 04',
    name: 'Test & Build',
    tool: 'Vitest + Vite',
    file: 'tests/*.test.js',
    desc: 'Unit & API integration tests execute before creating the production dist bundle.',
  },
  {
    step: 'STAGE 05',
    name: 'Container & Scan',
    tool: 'Docker + Trivy',
    file: 'Dockerfile',
    desc: 'Multi-stage non-root Alpine image built and scanned for CRITICAL/HIGH CVEs.',
  },
  {
    step: 'STAGE 06',
    name: 'Deploy & Monitor',
    tool: 'Nginx + K8s + Prometheus/Grafana',
    file: 'devops/k8s/ & docker-compose.yml',
    desc: 'Zero-downtime rollout with HPA autoscaling, /api/health probes, and /metrics scraping.',
  },
];

export default function DevOpsPipelineView({ state, apiConnected }) {
  const [healthPayload, setHealthPayload] = useState(null);
  const [metricsText, setMetricsText] = useState('');
  const [loading, setLoading] = useState(false);

  async function refreshLiveEndpoints() {
    setLoading(true);
    try {
      const [hRes, mRes] = await Promise.all([fetch('/api/health'), fetch('/metrics')]);
      if (hRes.ok) {
        setHealthPayload(await hRes.json());
      }
      if (mRes.ok) {
        setMetricsText(await mRes.text());
      }
    } catch {
      setHealthPayload({
        status: 'ok (client-simulated)',
        service: 'traffic-pulse',
        version: '1.0.0',
        note: 'Run `npm run build && npm start` or `docker compose up` for live Node.js server endpoints.',
      });
      setMetricsText(formatPrometheusMetrics(state, { totalRequests: 48, errorCount: 0 }));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshLiveEndpoints();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Pipeline Overview */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <GitBranch size={17} color="#2dd4bf" />
            Secure Multi-Stage CI/CD Pipeline Architecture
          </div>
          <span className="badge badge-resolved">
            <ShieldCheck size={12} /> 7 DevOps Tools Integrated
          </span>
        </div>

        <div className="card-body">
          <div className="pipeline-stages">
            {PIPELINE_STAGES.map((stage) => (
              <div className="stage-card" key={stage.step}>
                <div className="stage-step">{stage.step}</div>
                <div className="stage-name">{stage.name}</div>
                <div className="stage-tool">{stage.tool}</div>
                <div className="stage-desc">{stage.desc}</div>
                <div style={{ marginTop: 'auto', paddingTop: '6px', fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                  <code>{stage.file}</code>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Health & Prometheus Metrics */}
      <div className="split-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Server size={17} color="#10b981" />
              Live Health Probe (<code>/api/health</code>)
            </div>
            <button type="button" className="btn btn-sm" onClick={refreshLiveEndpoints} disabled={loading}>
              <RefreshCw size={12} /> {loading ? 'Refreshing...' : 'Probe Now'}
            </button>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', fontSize: '0.82rem' }}>
              <CheckCircle2 size={15} color={apiConnected ? '#10b981' : '#fbbf24'} />
              <span>
                Backend API Mode:{' '}
                <strong>{apiConnected ? 'Connected to Node.js Server' : 'Standalone Preview Simulation'}</strong>
              </span>
            </div>
            <pre className="code-block">{JSON.stringify(healthPayload, null, 2)}</pre>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Activity size={17} color="#38bdf8" />
              Prometheus Metrics Endpoint (<code>/metrics</code>)
            </div>
            <span className="badge badge-medium">Scraped every 15s</span>
          </div>
          <div className="card-body">
            <pre className="code-block">{metricsText}</pre>
          </div>
        </div>
      </div>

      {/* Stack Runbook */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Box size={17} color="#fbbf24" />
            DevOps Stack Orchestration Commands
          </div>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            Docker Compose • Jenkins • SonarQube • Trivy • Kubernetes • Prometheus • Grafana
          </span>
        </div>
        <div className="card-body">
          <pre className="code-block">{`# 1. Start full stack (Traffic Pulse App + Nginx + Jenkins + Prometheus + Grafana)
docker compose up -d --build

# 2. Optional: include SonarQube SAST server
docker compose --profile quality up -d

# 3. Run security vulnerability scan on container image with Trivy
trivy image --severity HIGH,CRITICAL traffic-pulse:latest

# 4. Deploy to Kubernetes with HorizontalPodAutoscaler & Ingress
kubectl apply -f devops/k8s/`}</pre>
        </div>
      </div>
    </div>
  );
}
