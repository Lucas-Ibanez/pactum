param([switch]$InicializarSomente)
# Entrada manual, sem prompts, argumentos livres ou bypass de permissões.
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$manifest = Get-Content -LiteralPath (Join-Path $projectRoot 'orquestracao/proveniencia/ferramentas-locais.json') -Raw | ConvertFrom-Json
$nodeBinary = Join-Path $projectRoot $manifest.node.binario
$stream = [IO.File]::OpenRead($nodeBinary)
$hasher = [Security.Cryptography.SHA256]::Create()
try { $digest = [BitConverter]::ToString($hasher.ComputeHash($stream)).Replace('-', '').ToLowerInvariant() }
finally { $stream.Dispose(); $hasher.Dispose() }
if ($digest -ne $manifest.node.sha256) { throw 'Node local divergente' }
$cli = Get-Command claude.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1
$version = & $cli.Source --version
if ($LASTEXITCODE -ne 0 -or $version -notmatch '^2\.1\.326\b') { throw 'Claude 2.1.326 homologado localmente exigido; revalidar outra versão' }
$previousPath = $env:PATH
$previousLocation = Get-Location
try {
  $env:PATH = (Split-Path -Parent $nodeBinary) + [IO.Path]::PathSeparator + $previousPath
  Set-Location -LiteralPath $projectRoot
  & $nodeBinary ferramentas/guardas/baseline.mjs
  if ($LASTEXITCODE -ne 0) { throw 'Baseline divergente' }
  $cliArgs = @('--agent', 'orquestrador', '--model', 'claude-opus-5-5', '--effort', 'high', '--permission-mode', 'default')
  if ($InicializarSomente) { $cliArgs += '--init-only' }
  & $cli.Source @cliArgs
  $resultCode = $LASTEXITCODE
} finally {
  $env:PATH = $previousPath
  Set-Location -LiteralPath $previousLocation.Path
}
exit $resultCode
