$ErrorActionPreference = 'SilentlyContinue'
$Root = 'D:\Victoria'
$Server = Join-Path $Root 'server'
$LogDir = Join-Path $Root 'logs'
$LogFile = Join-Path $LogDir 'giit-supervisor.log'
$DockerDesktop = Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
function Write-GIITLog([string]$Message) {
  Add-Content -Path $LogFile -Value ("{0} {1}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Message)
}
Write-GIITLog 'Supervisor started.'
while ($true) {
  try {
    $null = & docker info --format '{{.ServerVersion}}' 2>$null
    if ($LASTEXITCODE -ne 0) {
      if (-not (Get-Process -Name 'Docker Desktop' -ErrorAction SilentlyContinue)) {
        if (Test-Path $DockerDesktop) { Start-Process -FilePath $DockerDesktop; Write-GIITLog 'Started Docker Desktop.' }
      }
      Start-Sleep -Seconds 20
      continue
    }
    $dbState = & docker inspect -f '{{.State.Health.Status}}' giit-postgres 2>$null
    if ($LASTEXITCODE -ne 0 -or $dbState -eq 'unhealthy') {
      & docker compose -f (Join-Path $Root 'docker-compose.yml') up -d postgres 2>&1 | Out-Null
      Write-GIITLog 'Requested PostgreSQL container recovery.'
      Start-Sleep -Seconds 10
      continue
    }
    if ($dbState -ne 'healthy') { Start-Sleep -Seconds 10; continue }
    $apiListener = Get-NetTCPConnection -State Listen -LocalPort 4000 -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $apiListener) {
      Start-Process -FilePath 'node.exe' -ArgumentList 'dist/index.js' -WorkingDirectory $Server -WindowStyle Hidden
      Write-GIITLog 'Started GIIT API.'
    } else {
      try { $null = Invoke-RestMethod -Uri 'http://127.0.0.1:4000/health/ready' -TimeoutSec 3 }
      catch {
        $apiProcess = Get-CimInstance Win32_Process -Filter "ProcessId = $($apiListener.OwningProcess)"
        if ($apiProcess.CommandLine -like '*D:\Victoria\server\dist\index.js*') {
          Stop-Process -Id $apiListener.OwningProcess -Force
          Start-Process -FilePath 'node.exe' -ArgumentList 'dist/index.js' -WorkingDirectory $Server -WindowStyle Hidden
          Write-GIITLog 'Restarted GIIT API after readiness check failed.'
        } else { Write-GIITLog 'API port is occupied by an unrecognised process; left it untouched.' }
      }
    }
    $webListener = Get-NetTCPConnection -State Listen -LocalPort 5173 -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $webListener) {
      Start-Process -FilePath 'cmd.exe' -ArgumentList '/c','npm run dev -- --host 127.0.0.1' -WorkingDirectory $Root -WindowStyle Hidden
      Write-GIITLog 'Started GIIT web development server.'
    }
  } catch { Write-GIITLog ("Supervisor check error: " + $_.Exception.Message) }
  Start-Sleep -Seconds 15
}
