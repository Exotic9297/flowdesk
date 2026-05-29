# FlowDesk local startup (Windows)
# Run from project-mgmt folder: .\start-local.ps1

$root = $PSScriptRoot
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

Write-Host "Checking MongoDB on port 27017..." -ForegroundColor Cyan
$mongo = Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue
if (-not $mongo) {
  Write-Host "Starting MongoDB (mongod)..." -ForegroundColor Yellow
  if (-not (Test-Path "C:\data\db")) { New-Item -ItemType Directory -Path "C:\data\db" -Force | Out-Null }
  Start-Process -FilePath "mongod" -ArgumentList '--dbpath "C:\data\db"' -WindowStyle Minimized
  Start-Sleep -Seconds 4
}

Write-Host "Starting backend (http://localhost:5000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; npm run dev"

Start-Sleep -Seconds 3

Write-Host "Starting frontend (http://localhost:3000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontend'; npm start"

Write-Host ""
Write-Host "Done. Open http://localhost:3000" -ForegroundColor Green
Write-Host "Login: admin@company.com / admin123" -ForegroundColor Green
