$ErrorActionPreference = "Stop"

$ProjectDir = Split-Path -Parent $PSScriptRoot
$Port = 3001
$Url = "http://localhost:$Port"

function Test-ServerReady {
  try {
    $res = Invoke-WebRequest -Uri "$Url/api/health" -UseBasicParsing -TimeoutSec 2
    return $res.StatusCode -eq 200
  } catch {
    return $false
  }
}

if (-not (Test-ServerReady)) {
  if (-not (Test-Path (Join-Path $ProjectDir ".next\BUILD_ID"))) {
    Write-Host "MY FAMILY YANGI birinchi marta build qilinmoqda..."
    Push-Location $ProjectDir
    npm run build
    Pop-Location
  }

  Write-Host "MY FAMILY YANGI serveri ishga tushirilmoqda ($Url)..."
  Start-Process -FilePath "powershell.exe" -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$ProjectDir'; npm run start"
  ) -WindowStyle Minimized

  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-ServerReady) { break }
  }
}

Start-Process $Url
