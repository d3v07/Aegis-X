# Aegis-X Project Guidelines

## Tech Stack
- **Backend / API:** Node.js (TypeScript), Express, WebSockets
- **AI Orchestration:** Python 3.10+, FastAPI, LangGraph, LangChain
- **Vision Inference:** Ultralytics (YOLOv8), OpenCV, TensorRT
- **Databases:** PostgreSQL (Relational), Redis (Caching/Rate Limiting), Pinecone or Qdrant (Vector)
- **Infrastructure:** Docker, Docker Compose, GitHub Actions

## Commands
- Build Node: `npm run build`
- Test Node: `npm test`
- Lint Node: `npm run lint`
- Test Python: `python3 -m pytest`

## Architecture Overview
- A distributed system where Python handles high-throughput video/tensor operations and AI orchestration, and Node.js handles the API gateway, routing, WebRTC, and policy layers.
- The system must communicate via standard protocols (gRPC or HTTP/SSE for agents, WebRTC for voice, RTSP for video).

## Taste Constraints
- Keep code hyper-modular.
- Do not use generic naming conventions; use industrial/domain-specific language.
- Enforce strict typing in both TypeScript and Python.
