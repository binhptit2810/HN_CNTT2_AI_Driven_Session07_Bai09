param([Parameter(Mandatory=$true)][ValidateSet('old','new','legacy')][string]$Mode, [string]$Out)
# Chạy server với DB mới, chạy scripts/check.mjs, tắt server.
$root = Split-Path $PSScriptRoot -Parent
$app = Join-Path $root 'app'
Remove-Item (Join-Path $app 'server\data.db') -ErrorAction SilentlyContinue
$srv = Start-Process node -ArgumentList 'server/index.js' -WorkingDirectory $app -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 2
try {
  $env:NODE_NO_WARNINGS = '1'
  $lines = node (Join-Path $PSScriptRoot 'check.mjs') $Mode 2>&1
  $lines | ForEach-Object { Write-Output $_ }
  if ($Out) { $lines | Out-File -Encoding utf8 (Join-Path $root $Out) }
} finally {
  Stop-Process -Id $srv.Id -Force
  Remove-Item (Join-Path $app 'server\data.db') -ErrorAction SilentlyContinue
}
