# Aegis-X: Real-Time Voice and Vision Agents for Industrial Ecosystems

Aegis-X is a real-time, voice-and-vision enabled multi-agent dispatcher designed for industrial safety compliance and hazardous waste management.

## System Architecture
1. **API Routing Layer:** Dynamic dispatch to frontier (GPT-4o) and local (LLaMA 3) models.
2. **Vision Pipeline:** Edge-deployed YOLO for zero-latency hazard detection via RTSP streams.
3. **Voice Pipeline:** WebRTC-based streaming STT/TTS for natural, interruptible conversations.
4. **Cognitive Agents:** LangGraph-based multi-agent orchestration (Supervisor, Retrieval, Diagnostic, Self-Critique).
5. **Memory Tier:** Vector databases for Semantic Memory, Graph databases for Procedural Memory.
6. **Security & Policy:** Zero-trust RBAC, NLP-based PII redaction (Presidio), and token bucket rate limits.
