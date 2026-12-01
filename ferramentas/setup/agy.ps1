# CLI oficial fixada localmente; este launcher não instala nem faz login por conta própria.
# ARQ-04: o agy se autoatualiza trocando o próprio executável. O binário fixado nunca é executado:
# o launcher roda uma cópia descartável em .cache/ferramentas/agy-execucao/, restaurada pelo hash.
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$manifestPath = Join-Path $projectRoot 'orquestracao/proveniencia/ferramentas-locais.json'
if (-not (Test-Path -LiteralPath $manifestPath)) { throw 'Manifesto das ferramentas locais ausente.' }
$toolManifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$binary = [IO.Path]::GetFullPath((Join-Path $projectRoot $toolManifest.agy.binario))
$allowedRoot = [IO.Path]::GetFullPath((Join-Path $projectRoot '.cache/ferramentas')) + [IO.Path]::DirectorySeparatorChar
if (-not $binary.StartsWith($allowedRoot)) { throw 'Binário fora do cache de ferramentas autorizado.' }
function Get-Sha256([string]$caminho) { (Get-FileHash -LiteralPath $caminho -Algorithm SHA256).Hash.ToLowerInvariant() }
if ((Get-Sha256 $binary) -ne $toolManifest.agy.sha256) { throw 'agy fixado alterado: hash diverge da distribuição conferida. Revisar antes de usar.' }
$execDir = Join-Path $projectRoot '.cache/ferramentas/agy-execucao'
$execCopy = Join-Path $execDir ([IO.Path]::GetFileName($binary))
if (-not (Test-Path -LiteralPath $execCopy) -or (Get-Sha256 $execCopy) -ne $toolManifest.agy.sha256) {
  New-Item -ItemType Directory -Force -Path $execDir | Out-Null
  Get-ChildItem -LiteralPath $execDir -Filter 'agy*.old' -ErrorAction SilentlyContinue | Remove-Item -Force
  Copy-Item -LiteralPath $binary -Destination $execCopy -Force
  if ((Get-Sha256 $execCopy) -ne $toolManifest.agy.sha256) { throw 'Cópia de execução do agy diverge do hash fixado.' }
}
$env:AGY_CLI_DISABLE_AUTO_UPDATE = 'true'
& $execCopy @args
$codigo = $LASTEXITCODE
if ((Get-Sha256 $execCopy) -ne $toolManifest.agy.sha256) { Write-Warning 'O agy se autoatualizou na cópia de execução. O binário fixado está intacto; a cópia será restaurada na próxima chamada.' }
exit $codigo
