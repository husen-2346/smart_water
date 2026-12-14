# Launches Smart water backend (FastAPI) and frontend (Vite) in separate PowerShell windows.
# Usage from repo root: .\start.ps1

$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $RepoRoot "backend"
$FrontendDir = Join-Path $RepoRoot "namma_neeru_frontend"
$UvicornExe = Join-Path $BackendDir "venv\Scripts\uvicorn.exe"

if (-not (Test-Path $UvicornExe)) {
    Write-Error "Virtual environment uvicorn not found at $UvicornExe. Create backend\venv and install backend\requirements.txt first."
    exit 1
}

if (-not (Test-Path (Join-Path $BackendDir ".env"))) {
    Write-Error "backend\.env is missing. Copy backend\.env.example to backend\.env and fill in DB_PASSWORD and JWT_SECRET_KEY."
    exit 1
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$BackendDir'; & '$UvicornExe' app.main:app --reload"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$FrontendDir'; npm run dev"

Write-Host "Started Smart water backend (http://localhost:8000/docs) and frontend (http://localhost:5173)."
