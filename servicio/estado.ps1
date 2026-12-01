$ErrorActionPreference = 'Continue'
$taskName = 'SuitePDF'
$root = Split-Path $PSScriptRoot -Parent
$log = Join-Path $root 'logs\servicio.log'

$task = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
if (-not $task) {
  Write-Host 'Servicio Suite PDF: NO INSTALADO'
  Write-Host 'Instale con servicio\instalar.bat (como administrador).'
  Write-Host 'Mientras tanto puede usar iniciar.bat (deja una ventana abierta).'
  exit 1
}

$info = Get-ScheduledTaskInfo -TaskName $taskName
Write-Host "Servicio Suite PDF: $($task.State)"
Write-Host "Ultimo resultado: $($info.LastTaskResult)"
Write-Host "Ultima ejecucion: $($info.LastRunTime)"

try {
  $http = (Invoke-WebRequest -Uri 'http://127.0.0.1:8080/' -UseBasicParsing -TimeoutSec 3).StatusCode
  Write-Host "Puerto 8080: HTTP $http"
} catch {
  Write-Host 'Puerto 8080: no responde'
}

if (Test-Path $log) {
  Write-Host 'Ultimas lineas del registro:'
  Get-Content $log -Tail 8
}
