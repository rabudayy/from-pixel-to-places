Set-Location $PSScriptRoot
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host 'Install Node.js LTS at https://nodejs.org/'; Read-Host 'Press Enter'; exit 1 }
if (-not (Test-Path node_modules)) { npm install; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
Start-Process 'http://localhost:3000'
npm run dev
