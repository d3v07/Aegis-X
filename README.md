# Aegis-X: Autonomous Industrial Safety Dispatcher

Aegis-X is a production-grade multi-agent system designed for industrial safety compliance and hazardous waste management. It leverages real-time vision edge processing, autonomous AI reasoning, and low-latency voice interaction to ensure zero-harm industrial environments.

## 🚀 Key Features

- **Real-Time Vision Edge:** YOLOv8 with TensorRT acceleration and ByteTrack for worker/PPE tracking.
- **Autonomous Reasoning:** LangGraph-orchestrated multi-agent pipeline (Supervisor, Retrieval, Diagnostic, Critique).
- **Procedural Memory:** Neo4j knowledge graph for enforcing complex regulatory and safety workflows.
- **Natural Interface:** WebRTC-based streaming voice conversations with dynamic interruption support.
- **Enterprise Security:** Microsoft Presidio-powered PII redaction, Zero-Trust RBAC, and Token-Bucket rate limiting.
- **Full Observability:** Distributed tracing via OpenTelemetry with Prometheus and Grafana dashboards.

## 🛠 Tech Stack

- **Backend:** Node.js (TypeScript), Express, WebSocket, Prisma (PostgreSQL, Redis).
- **AI/ML:** Python 3.12, FastAPI, LangChain, LangGraph, Ultralytics YOLOv8, Microsoft Presidio.
- **Infrastructure:** Docker, Kubernetes, Neo4j, Pinecone/Qdrant.
- **Frontend:** Next.js 14, Vanilla CSS, WebRTC.

## 📦 Getting Started

### Prerequisites
- Docker & Docker Compose
- Python 3.12
- Node.js 20+
- Neo4j instance

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/d3v07/Aegis-X.git
   cd Aegis-X
   ```

2. **Setup Infrastructure:**
   ```bash
   docker compose up -d
   ```

3. **Install Backend Dependencies:**
   ```bash
   npm install
   npx prisma migrate dev
   ```

4. **Setup Python Environment:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

5. **Initialize Dashboard:**
   ```bash
   cd dashboard
   npm install
   ```

## 📈 Monitoring & Maintenance

- **Prometheus:** `http://localhost:9090`
- **Grafana:** `http://localhost:3001` (Default: admin/admin)
- **API Health:** `http://localhost:3000/health`

## ⚖️ License

MIT
