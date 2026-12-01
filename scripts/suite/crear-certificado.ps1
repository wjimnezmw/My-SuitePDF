param(
  [Parameter(Mandatory = $true)][string]$OutDir,
  [Parameter(Mandatory = $true)][string]$PassFile,
  [Parameter(Mandatory = $true)][string]$Names
)

$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$dns = New-Object System.Collections.Generic.List[string]
$ips = New-Object System.Collections.Generic.List[string]
foreach ($name in ($Names -split ',')) {
  $value = $name.Trim()
  if (-not $value) { continue }
  $parsed = $null
  if ([System.Net.IPAddress]::TryParse($value, [ref]$parsed)) {
    $ips.Add($value)
  } else {
    $dns.Add($value)
  }
}
if (-not $dns.Contains('localhost')) { $dns.Insert(0, 'localhost') }
if (-not $ips.Contains('127.0.0.1')) { $ips.Insert(0, '127.0.0.1') }

$san = @()
foreach ($name in $dns) { $san += "DNS=$name" }
foreach ($ip in $ips) { $san += "IPAddress=$ip" }
$sanText = '2.5.29.17={text}' + ($san -join '&')
$eku = '2.5.29.37={text}1.3.6.1.5.5.7.3.1'

$cert = New-SelfSignedCertificate `
  -Subject 'CN=Suite PDF' `
  -CertStoreLocation 'Cert:\CurrentUser\My' `
  -KeyAlgorithm RSA `
  -KeyLength 2048 `
  -KeyExportPolicy Exportable `
  -NotAfter (Get-Date).AddYears(3) `
  -TextExtension @($eku, $sanText)

$pass = Get-Content -Raw -Path $PassFile
$secure = ConvertTo-SecureString $pass.Trim() -AsPlainText -Force
Export-PfxCertificate -Cert $cert -FilePath (Join-Path $OutDir 'suitepdf.pfx') -Password $secure | Out-Null
Export-Certificate -Cert $cert -FilePath (Join-Path $OutDir 'suitepdf.cer') | Out-Null
Write-Output "Certificado creado para: $($san -join ', ')"
