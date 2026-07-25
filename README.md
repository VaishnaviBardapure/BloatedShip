# BloatedShip

This project provides a minimal Node.js service with a single health endpoint at `/health` that returns `200 OK`.

## Project structure

- `app/` contains the application code.
- `docker/` contains an intentionally insecure Dockerfile and a placeholder for a hardened Dockerfile.
- `.github/workflows/` contains a GitHub Actions workflow for building the image and running Trivy.
- `k8s/` contains a placeholder Kubernetes deployment manifest.

## Run locally

```bash
npm start
```

Then open http://localhost:3000/health.

## Container notes

- The Dockerfile in `docker/Dockerfile` is intentionally insecure to demonstrate common container-hardening issues.
- The Dockerfile in `docker/Dockerfile.good` is a safer starting point for production use.
- A root-level [Dockerfile.bad](Dockerfile.bad) is also included for the requested before-demo scenario.

## Demo commands

Once Docker Desktop and Trivy are available locally, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\run-demo.ps1
```

This will build the image, record its size, and run Trivy for the before-demo evidence.
