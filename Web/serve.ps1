#!/usr/bin/env pwsh
# Serves this Unity Web build on http://localhost:<Port>/ and opens the browser.
# Usage: ./serve.ps1 [-Port 8080] [-NoBrowser]
param(
    [int]$Port = 8080,
    [switch]$NoBrowser
)

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js was not found on PATH. Install it from https://nodejs.org/"
    exit 1
}

if (-not $NoBrowser) {
    Start-Process "http://localhost:$Port/"
}

$Root = $PSScriptRoot
node (Join-Path $Root 'serve.js') $Port $Root
exit $LASTEXITCODE
