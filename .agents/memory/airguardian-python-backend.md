---
name: AirGuardian Python backend setup
description: How the Python FastAPI backend is wired into the api-server artifact in this project
---

## Rule
Python FastAPI backend lives at `artifacts/api-server/python/`. The api-server's `dev` script runs uvicorn directly — do NOT try pip install in the dev script.

**Why:** NixOS (Replit) blocks `pip install` from shell scripts with an externally-managed-environment error. Python packages must be installed via the `installLanguagePackages` callback (package-management skill). Once installed via that callback, they are available globally in the NixOS environment — no pip install step needed in the dev script.

**How to apply:** If new Python packages are needed, use `installLanguagePackages({ language: "python", packages: [...] })` in CodeExecution. The dev script just runs `cd python && uvicorn app.main:app --host 0.0.0.0 --port $PORT --reload`.

## Current api-server/package.json dev script
```json
"dev": "cd python && uvicorn app.main:app --host 0.0.0.0 --port $PORT --reload"
```

## CORS
The FastAPI app uses `allow_origins=["*"]` and `allow_credentials=False` for Replit proxy compatibility.

## Health endpoint
Added `/api/healthz` to `artifacts/api-server/python/app/main.py` to satisfy the artifact.toml health check (which checks `/api/healthz` through the proxy).
