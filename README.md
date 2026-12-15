# Traffic Pulse — Urban Traffic Intelligence & Secure Multi-Stage CI/CD Pipeline

Traffic Pulse addresses urban arterial gridlock, slow incident triage, and reactive traffic-signal timing through a real-time operations command web application paired with a hardened, multi-stage DevOps CI/CD & observability pipeline.

## Problem Statement

Urban intersections frequently suffer from static signal cycles, uncoordinated bottleneck propagation, delayed citizen incident triage, and blocked emergency vehicle corridors. **Traffic Pulse** unifies:

- **Live Urban Arterial Pulse Grid**: Interactive city network displaying real-time corridor speeds, congestion ratios, signal countdown timers, queue counts, and active incident pins.
- **Incident Reporting & Triage Workflow**: Citizens and operators broadcast collisions, bottlenecks, roadwork, waterlogging, or signal faults, then dispatch patrols and resolve incidents.
- **AI Signal Rebalance & Emergency Green-Wave**: Re-optimizes signal phases across all 9 intersections or clears an Emergency Green-Wave along a priority arterial.
- **Lowest-Congestion Route Advisor**: Computes shortest-delay routes using live speed and incident-weighted Dijkstra routing.
- **Built-in Observability Endpoints**: Exposes `/api/health` (readiness/liveness JSON) and `/metrics` (Prometheus exposition telemetry).

---

## Integrated DevOps Toolchain (7 Tools)

| Stage | Tool | Configuration | Purpose |
| :--- | :--- | :--- | :--- |
| 1. Source & CI | **GitHub Actions** | `.github/workflows/ci-cd.yml` | PR/commit checks, `npm audit`, ESLint, Vitest, Docker build, Trivy SARIF upload |
| 2. CI/CD Orchestrator | **Jenkins** | `Jenkinsfile` | Multi-stage declarative pipeline from checkout to deployment & smoke test |
| 3. SAST & Quality Gate | **SonarQube + ESLint** | `sonar-project.properties`, `eslint.config.js` | Static analysis, code quality gate, and security hotspot scanning |
| 4. Containerization | **Docker & Compose** | `Dockerfile`, `docker-compose.yml` | Multi-stage non-root Alpine image (`USER appuser`, `HEALTHCHECK`) + full stack |
| 5. Container Security | **Trivy** | `Jenkinsfile`, `.github/workflows/ci-cd.yml` | Scans built images for `HIGH` and `CRITICAL` CVEs before deployment |
| 6. Reverse Proxy & Orchestration | **Nginx + Kubernetes** | `devops/nginx/nginx.conf`, `devops/k8s/*.yaml` | Security headers, gzip, non-root K8s Deployment, probes, Ingress, and HPA |
| 7. Monitoring & Dashboards | **Prometheus + Grafana** | `devops/prometheus/`, `devops/grafana/` | Scrapes `/metrics` every 15s into a pre-provisioned Traffic Pulse SRE dashboard |

```
[Git Commit] -> [GitHub Actions / Jenkins]
                     |
                     +-> npm audit + ESLint + SonarQube (SAST)
                     +-> Vitest Unit & API Tests + Vite Build
                     +-> Docker Multi-Stage Build (Non-Root Alpine)
                     +-> Trivy CVE Scan (HIGH/CRITICAL Gate)
                     +-> Deploy (Docker Compose / Nginx / Kubernetes HPA)
                     +-> Prometheus (/metrics) -> Grafana SRE Dashboard
```

---

## Running Locally

```bash
# Install dependencies
npm install

# Run unit & API integration tests
npm test

# Lint codebase
npm run lint

# Build production frontend + start full server (UI + /api/* + /metrics)
npm run build
npm start
# Open http://localhost:3000
```

## Running the Full DevOps Stack (Docker Compose)

```bash
# Start Traffic Pulse + Nginx + Jenkins + Prometheus + Grafana
docker compose up -d --build

# Optional: also start SonarQube for SAST scanning
docker compose --profile quality up -d
```

- **Traffic Pulse (via Nginx)**: `http://localhost`
- **Traffic Pulse Direct / Health / Metrics**: `http://localhost:3000/api/health` and `http://localhost:3000/metrics`
- **Jenkins**: `http://localhost:8080`
- **Prometheus**: `http://localhost:9090`
- **Grafana**: `http://localhost:3001` (default `admin` / `trafficpulse`)
