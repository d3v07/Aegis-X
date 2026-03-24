# Aegis-X: Industrial Safety Multi-Agent Dispatcher

Real-time safety incident detection and response coordination using autonomous AI agents, vision processing, and knowledge graph reasoning.

## What It Does

Aegis-X monitors industrial workspaces for safety violations (worker PPE, hazard zones, equipment misuse) and coordinates procedural responses. When an incident is detected:

1. **Vision Agent** processes live video via YOLOv8, identifies workers and PPE state.
2. **Retrieval Agent** fetches relevant safety procedures from Neo4j knowledge graph.
3. **Diagnostic Agent** assesses incident severity and required response.
4. **Self-Critique Agent** validates reasoning before alerting supervisors.
5. **Voice Interface** delivers real-time notifications via WebRTC streaming.

Multi-agent orchestration is powered by LangGraph with deterministic state management.

## Evidence

**Core Architecture** (`src/agents/`):
- `supervisor.ts:36–50` — StateGraph-based multi-agent pipeline with explicit node routing
- `procedural-memory.ts` — Neo4j integration for storing and retrieving industrial safety workflows
- `voice/streaming.ts` — WebRTC client for low-latency voice notifications

**Vision Processing**:
- YOLOv8 model weights tracked in repo (yolov8n.pt, 6.5 MB)
- ByteTrack for worker/PPE tracking across frames
- Real-time detection on video streams

**Data Layer**:
- Prisma + PostgreSQL for relational incident logs
- Redis for caching and rate limiting (Token-Bucket)
- Pinecone/Qdrant for embedding-based procedure search
- Neo4j for procedural memory and workflow graphs

**Observability**:
- OpenTelemetry SDK packages for distributed tracing
- Prometheus metrics and Grafana dashboards (`monitoring/`)

**Security**:
- JWT token validation on all API endpoints
- Prisma schema with RBAC role column
- Input sanitization via Zod schemas

**Testing**: 684 lines of test coverage:
- `tests/agents/pipeline.test.ts` — Multi-agent workflow integration tests
- `tests/agents/procedural-memory.test.ts` — Neo4j knowledge retrieval tests

**Tech Stack**:
- Backend: Node.js 20+, Express, TypeScript
- AI/ML: Python 3.12, FastAPI, LangChain, LangGraph, Ultralytics YOLOv8
- Databases: PostgreSQL, Redis, Neo4j
- Infrastructure: Docker Compose (local), Kubernetes manifests (`k8s/`)
- Frontend: Next.js 14, WebRTC
- Deployment: Vercel (dashboard config in vercel.json)

## Deployment

**Local Development**:
```bash
git clone https://github.com/d3v07/Aegis-X.git
cd Aegis-X
docker compose up -d
npm install && npx prisma migrate dev
cd dashboard && npm install
npm run dev
```

**Live Access**:
- Dashboard: Vercel deployment (configure in Vercel dashboard)
- Health check: `http://localhost:3000/health`
- Monitoring:
  - Prometheus: `http://localhost:9090`
  - Grafana: `http://localhost:3001` (admin/admin)

**CI/CD**: GitHub Actions with lint, test, build stages

## Known Limitations

- Vision processing currently requires centralized deployment; edge inference not yet implemented
- Zero-Trust RBAC documented but not fully enforced in all endpoints
- No public SLA or uptime tracking

## License

MIT
