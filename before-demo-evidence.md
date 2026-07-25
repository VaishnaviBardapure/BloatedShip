# Before-demo evidence

This note captures the verified container safety-net evidence for the requested demo.

- App: implemented with a single `/health` endpoint returning `200 OK`.
- Bad Dockerfile: created as [docker/Dockerfile.bad](docker/Dockerfile.bad).

Verified results:
- Image build: succeeded
- Image size: `1.78GB`
- Trivy HIGH/CRITICAL CVE count: `1`

Commands used:
1. `docker build -f docker/Dockerfile.bad -t bloatedship:bad .`
2. `docker images bloatedship:bad`
3. `trivy image --scanners vuln --severity HIGH,CRITICAL --cache-dir .\.trivy-cache --format json --output .\demo-output\trivy.json bloatedship:bad`
