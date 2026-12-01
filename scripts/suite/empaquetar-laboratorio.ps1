param(
  [string]$Destination = ''
)

$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
Set-Location $root

Write-Host 'Comprobando que la suite esté lista...'
& node "$root\scripts\suite\preparar-traslado.mjs"
if ($LASTEXITCODE -ne 0) {
  throw 'La suite no está lista. Revise documentacion\INFORME_TRASLADO.txt'
}

if (-not $Destination) {
  $desktop = [Environment]::GetFolderPath('Desktop')
  $stamp = Get-Date -Format 'yyyyMMdd-HHmm'
  $Destination = Join-Path $desktop "SuitePDF-laboratorio-$stamp.zip"
}

$temp = Join-Path $env:TEMP ("SuitePDF-pack-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $temp | Out-Null
$copyRoot = Join-Path $temp 'SuitePDF'
New-Item -ItemType Directory -Force -Path $copyRoot | Out-Null

Write-Host "Copiando archivos a un paquete limpio..."
$args = @(
  $root, $copyRoot, '/E', '/NFL', '/NDL', '/NJH', '/NJS', '/nc', '/ns', '/np',
  '/XD', 'certs', '.git', '.cursor',
  '/XF', '*.zip'
)
& robocopy @args | Out-Null
$roboCode = $LASTEXITCODE
if ($roboCode -ge 8) {
  throw "Robocopy falló con código $roboCode"
}

if (Test-Path (Join-Path $copyRoot 'certs')) {
  Remove-Item -Recurse -Force (Join-Path $copyRoot 'certs')
}

if (Test-Path $Destination) { Remove-Item -Force $Destination }
Write-Host "Comprimiendo: $Destination"
Compress-Archive -Path $copyRoot -DestinationPath $Destination -CompressionLevel Optimal

Remove-Item -Recurse -Force $temp
$sizeMb = [math]::Round((Get-Item $Destination).Length / 1MB, 1)
Write-Host "LISTO: $Destination ($sizeMb MB)"
Write-Host 'En el laboratorio: descomprimir, Node 24 si falta, servicio\instalar.bat'
Write-Host 'Documentacion: documentacion\LEEME.md'
Write-Host 'Este zip no incluye certs.'
