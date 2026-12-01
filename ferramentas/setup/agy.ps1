# CLI oficial fixada localmente; este launcher não instala nem faz login por conta própria.
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$manifestPath = Join-Path $projectRoot 'orquestracao/proveniencia/ferramentas-locais.json'
if (-not (Test-Path -LiteralPath $manifestPath)) { throw 'Manifesto das ferramentas locais ausente.' }
$toolManifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$binary = [IO.Path]::GetFullPath((Join-Path $projectRoot $toolManifest.agy.binario))
$allowedRoot = [IO.Path]::GetFullPath((Join-Path $projectRoot '.cache/ferramentas')) + [IO.Path]::DirectorySeparatorChar
if (-not $binary.StartsWith($allowedRoot)) { throw 'Binário fora do cache de ferramentas autorizado.' }
if ((Get-FileHash -LiteralPath $binary -Algorithm SHA256).Hash.ToLowerInvariant() -ne $toolManifest.agy.sha256) { throw 'agy alterado: hash diverge da distribuição conferida. Revisar antes de usar.' }
& $binary @args
exit $LASTEXITCODE
