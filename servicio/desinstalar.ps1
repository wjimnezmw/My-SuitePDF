#Requires -RunAsAdministrator
$ErrorActionPreference = 'Stop'
$taskName = 'SuitePDF'

$existing = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
if (-not $existing) {
  Write-Host 'El servicio Suite PDF no estaba instalado.'
  exit 0
}

Stop-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
Unregister-ScheduledTask -TaskName $taskName -Confirm:$false
Write-Host 'Servicio Suite PDF desinstalado.'
