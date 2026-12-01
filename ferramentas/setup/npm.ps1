# Node/npm locais para este repositório; não altera o PATH persistente do Windows.
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$nodeDirectory = Join-Path $projectRoot '.cache/ferramentas/node/node-v26.13.1-win-x64'
$nodeBinary = Join-Path $nodeDirectory 'node.exe'
if (-not (Test-Path -LiteralPath $nodeBinary)) { throw 'Node 26 local ausente. Consulte docs/desbloqueio-setup.md.' }
$manifestPath = Join-Path $projectRoot 'orquestracao/proveniencia/ferramentas-locais.json'
if (-not (Test-Path -LiteralPath $manifestPath)) { throw 'Manifesto de ferramentas locais ausente.' }
$toolManifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$nodeStream = [IO.File]::OpenRead($nodeBinary)
$nodeHasher = [Security.Cryptography.SHA256]::Create()
try {
  $nodeDigest = [BitConverter]::ToString($nodeHasher.ComputeHash($nodeStream)).Replace('-', '').ToLowerInvariant()
} finally {
  $nodeStream.Dispose()
  $nodeHasher.Dispose()
}
if ($nodeDigest -ne $toolManifest.node.sha256) { throw 'Node local alterado: conferir a distribuição oficial antes de executar.' }
$npmCommand = Get-Command npm.cmd -CommandType Application -ErrorAction Stop | Select-Object -First 1
$npmCli = Join-Path (Split-Path -Parent $npmCommand.Source) 'node_modules/npm/bin/npm-cli.js'
if (-not (Test-Path -LiteralPath $npmCli)) { throw 'Não foi possível localizar o npm instalado sem alterar o sistema.' }
$npmVersion = & $nodeBinary $npmCli --version
if ($LASTEXITCODE -ne 0 -or $npmVersion -ne '11.19.0') { throw "npm 11.19.0 obrigatório; encontrado: $npmVersion" }
$previousPath = $env:PATH
$previousLocation = Get-Location
try {
  $env:PATH = $nodeDirectory + [IO.Path]::PathSeparator + $previousPath
  Set-Location -LiteralPath $projectRoot
  & $nodeBinary $npmCli @args
  $taskExitCode = $LASTEXITCODE
} finally {
  $env:PATH = $previousPath
  Set-Location -LiteralPath $previousLocation.Path
}
exit $taskExitCode
