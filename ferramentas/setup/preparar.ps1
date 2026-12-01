# Aquisição reexecutável e local; não executa instalador de fornecedor ou login.
param([switch]$ComWsl)
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$beforeLocation = Get-Location
try {
  Set-Location -LiteralPath $projectRoot
  & node ferramentas/setup/baixar_ferramentas.mjs
  if ($LASTEXITCODE -ne 0) { throw 'Aquisição oficial não concluída; arquivos existentes preservados.' }
  $downloads = Get-Content -LiteralPath 'orquestracao/execucoes/BOOT-desbloqueio-downloads.json' -Raw | ConvertFrom-Json
  $zipFile = Join-Path $projectRoot $downloads.node.arquivo
  if ((Get-FileHash -LiteralPath $zipFile -Algorithm SHA256).Hash.ToLowerInvariant() -ne $downloads.node.sha256) { throw 'ZIP Node divergente' }
  $target = [IO.Path]::GetFullPath((Join-Path $projectRoot '.cache/ferramentas/node'))
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $archive = [IO.Compression.ZipFile]::OpenRead($zipFile)
  try {
    foreach ($entry in $archive.Entries) {
      $resolved = [IO.Path]::GetFullPath((Join-Path $target $entry.FullName))
      if (-not $resolved.StartsWith($target + [IO.Path]::DirectorySeparatorChar)) { throw 'Escape de caminho no ZIP' }
    }
    $nodeEntry = $archive.GetEntry('node-v26.13.1-win-x64/node.exe')
    if ($null -eq $nodeEntry) { throw 'Node ausente no ZIP' }
    $stream = $nodeEntry.Open()
    $digest = [Security.Cryptography.SHA256]::Create()
    try { $expectedExeHash = [Convert]::ToHexString($digest.ComputeHash($stream)).ToLowerInvariant() } finally { $digest.Dispose(); $stream.Dispose() }
  } finally { $archive.Dispose() }
  $nodeBinary = Join-Path $target 'node-v26.13.1-win-x64/node.exe'
  if (-not (Test-Path -LiteralPath $nodeBinary)) { [IO.Compression.ZipFile]::ExtractToDirectory($zipFile, $target) }
  if ((Get-FileHash -LiteralPath $nodeBinary -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expectedExeHash) { throw 'Node extraído diverge do executável no arquivo oficial' }
  & $nodeBinary ferramentas/setup/registrar_ferramentas_locais.mjs $expectedExeHash
  if ($LASTEXITCODE -ne 0) { throw 'Registro determinístico de proveniência não concluído' }
  if ($ComWsl) {
    & $nodeBinary ferramentas/setup/baixar_node_linux.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Preparação Node Linux/WSL não concluída' }
  }
  Write-Output 'Node 26.13.1 e agy 1.5.20 preparados localmente; nenhuma sessão autenticada foi iniciada.'
} finally { Set-Location -LiteralPath $beforeLocation.Path }
