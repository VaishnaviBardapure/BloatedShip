# BloatedShip

BloatedShip is a small container-hardening demo project. It shows how a simple Node.js service can be packaged into a Docker image, compared against a bloated/insecure version, and then improved into a leaner and safer image.

## What this project demonstrates

- A minimal Node app exposing `/health` and a simple landing page.
- A bloated Docker image for the "before" state.
- A leaner Docker image for the "after" state.
- Security scanning with Trivy to show vulnerability differences.
- A simple CI workflow that builds both images and only publishes the hardened image if it passes the scan.

## Architecture diagram

```text
User / Browser
   │
   ▼
Node.js App (Container)
   │
   ├── /health  -> returns OK
   └── /        -> simple demo landing page
```

## Prerequisites

- Docker Desktop
- Trivy
- PowerShell 7+ (recommended on Windows)
- Optional: kubectl for the Kubernetes deployment demo

## Run locally manually

### 1) Build the bloated image

```powershell
docker build -f docker/Dockerfile.bad -t bloatedship:bad .
```

### 2) Run the bloated image

```powershell
docker run --rm -p 3000:3000 bloatedship:bad
```

Open http://localhost:3000/health in a browser or run:

```powershell
curl http://localhost:3000/health
```

### 3) Build the lean image

```powershell
docker build -f docker/Dockerfile.good -t bloatedship:good .
```

### 4) Run the lean image

```powershell
docker run --rm -p 3001:3000 bloatedship:good
```

Open http://localhost:3001/health or run:

```powershell
curl http://localhost:3001/health
```

### 5) Compare image sizes

```powershell
docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}" | findstr /I "bloatedship"
```

### 6) Scan both images with Trivy

```powershell
docker run --rm -v //var/run/docker.sock:/var/run/docker.sock aquasec/trivy:0.53.0 image --severity HIGH,CRITICAL bloatedship:bad
docker run --rm -v //var/run/docker.sock:/var/run/docker.sock aquasec/trivy:0.53.0 image --severity HIGH,CRITICAL bloatedship:good
```

## Optional Kubernetes demo

```powershell
kubectl apply -f k8s/deployment.yaml
kubectl get pods
kubectl get svc
```

## CI and interview answer

The GitHub Actions workflow builds both Dockerfiles, scans both images, and only publishes the hardened image to GHCR if its scan passes. The insecure image is still scanned for comparison, but it does not block the pipeline.

## Project structure

- `app/` contains the application code.
- `docker/` contains the bloated and hardened Dockerfiles.
- `.github/workflows/` contains the CI pipeline that builds and scans the images.
- `k8s/` contains a basic Kubernetes deployment manifest.
