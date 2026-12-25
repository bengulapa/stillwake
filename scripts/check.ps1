# Syntax and whitespace checks for Stillwake. Run from the repository root: .\scripts\check.ps1
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)

$failed = $false
Get-ChildItem app.js, shared\*.js, themes\*.js | ForEach-Object {
  node --check $_.FullName
  if ($LASTEXITCODE -ne 0) { $failed = $true }
}

git diff --check
if ($LASTEXITCODE -ne 0) { $failed = $true }

if ($failed) { Write-Host 'Checks failed.' -ForegroundColor Red; exit 1 }
Write-Host 'Syntax and whitespace checks passed.' -ForegroundColor Green
