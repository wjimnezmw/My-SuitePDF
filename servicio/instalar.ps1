#Requires -RunAsAdministrator
$ErrorActionPreference = 'Stop'

$root = Split-Path $PSScriptRoot -Parent
$taskName = 'SuitePDF'
$runner = Join-Path $PSScriptRoot 'ejecutar.cmd'
$logs = Join-Path $root 'logs'

if (-not (Test-Path $runner)) { throw "No esta $runner" }
if (-not (Test-Path (Join-Path $root 'dist\index.html'))) {
  throw 'Falta dist\index.html. Copie la carpeta completa de Suite PDF.'
}

New-Item -ItemType Directory -Force -Path $logs | Out-Null

$existing = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
if ($existing) {
  Stop-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
  Unregister-ScheduledTask -TaskName $taskName -Confirm:$false
}

$action = New-ScheduledTaskAction -Execute $runner -WorkingDirectory $root
$trigger = New-ScheduledTaskTrigger -AtStartup
$settings = New-ScheduledTaskSettingsSet `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -StartWhenAvailable `
  -RestartCount 3 `
  -RestartInterval (New-TimeSpan -Minutes 1) `
  -ExecutionTimeLimit ([TimeSpan]::Zero) `
  -MultipleInstances IgnoreNew
$principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest

Register-ScheduledTask `
  -TaskName $taskName `
  -Action $action `
  -Trigger $trigger `
  -Settings $settings `
  -Principal $principal `
  -Description 'Suite PDF Monomeros: sirve la aplicacion en los puertos 8080 y 8443 sin ventana visible.' | Out-Null

Start-ScheduledTask -TaskName $taskName
Start-Sleep -Seconds 2

$info = Get-ScheduledTaskInfo -TaskName $taskName
Write-Host 'Servicio Suite PDF instalado.'
Write-Host "Estado: $($info.LastTaskResult) (0 = en marcha o recien iniciado)"
Write-Host 'Arranca solo al encender el equipo, sin ventana de CMD.'
Write-Host 'Local:  http://127.0.0.1:8080'
Write-Host 'Red:    https://IP-DEL-SERVIDOR:8443'
Write-Host "Registro: $logs\servicio.log"
Write-Host 'Para detener: servicio\desinstalar.bat'
