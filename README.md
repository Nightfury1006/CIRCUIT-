# CIRCUIT — Monorepo Overview

AI-powered Construction & Demolition (C&D) waste segmentation, reference-based material quantification, circular reuse matching, geospatial discovery, and environmental impact platform.

## Architecture Rule
> **The frontend never directly accesses the AI model or database.** All business operations flow through the FastAPI backend REST API (`/api/v1/*`).

## Structure
```text
circuit/
├── frontend/          # Next.js 16 + React 19 + TypeScript (this active workspace)
│   ├── app/           # App Router routes matching specification
│   ├── components/    # ui/, dashboard/, analysis/, maps/, marketplace/, layout/, motion/
│   ├── hooks/         # TanStack Query API hooks & motion utilities
│   ├── lib/           # API client, mock fallback data, quantification & matching math
│   └── types/         # Strict TypeScript domain models
├── backend/           # FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL/PostGIS (planned)
├── ai-engine/         # Ultralytics YOLO-seg + PyTorch + OpenCV + NumPy (planned)
└── docs/              # Architecture, API spec, DB schema, model card (planned)
```

## Quick Start (Frontend)
```bash
cd frontend
npm install
npm run dev
```

Set `NEXT_PUBLIC_USE_MOCK_API=false` and `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` in `.env.local` to connect directly to the FastAPI backend.
