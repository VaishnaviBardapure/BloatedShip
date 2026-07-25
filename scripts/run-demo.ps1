$ErrorActionPreference = 'Stop'
$ImageName = 'bloatedship:bad'
$OutputDir = Join-Path $PSScriptRoot '..\demo-output'
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

Write-Host 'Building the intentionally insecure image...'
docker build -f docker/Dockerfile.bad -t $ImageName .

Write-Host 'Recording image size...'
docker images $ImageName --format 'table {{.Repository}}:{{.Tag}}\t{{.Size}}' | Tee-Object -FilePath (Join-Path $OutputDir 'image-size.txt')

Write-Host 'Running Trivy scan...'
trivy image --severity HIGH,CRITICAL --format table $ImageName | Tee-Object -FilePath (Join-Path $OutputDir 'trivy.txt')
