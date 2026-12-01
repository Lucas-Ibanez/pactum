param([string]$Requisicao, [switch]$Compilar, [string]$Destino)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
try {
  if ($Compilar) {
    if (-not [IO.Path]::IsPathRooted($Destino) -or [IO.File]::Exists($Destino)) { throw 'Destino exclusivo de compilação inválido' }
    Add-Type -Path (Join-Path $PSScriptRoot 'processo_windows.cs') -OutputAssembly $Destino
    exit 0
  }
  $texto = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($Requisicao))
  $pedido = ConvertFrom-Json -InputObject $texto
  if ($pedido.marcador -notmatch '^PACTUM_JOB_[a-f0-9-]{36}$') { throw 'Protocolo de processo inválido' }
  $programa = Get-Command -Name $pedido.cmd -CommandType Application -ErrorAction Stop | Select-Object -First 1
  if ([IO.Path]::GetExtension($programa.Source) -ne '.exe') { throw 'Exec-form exige executável Windows; shell recusado' }
  $assemblyStream = [IO.File]::OpenRead($pedido.assembly)
  $assemblyHasher = [Security.Cryptography.SHA256]::Create()
  try { $digest = [BitConverter]::ToString($assemblyHasher.ComputeHash($assemblyStream)).Replace('-', '').ToLowerInvariant() }
  finally { $assemblyStream.Dispose(); $assemblyHasher.Dispose() }
  if ($digest -ne $pedido.sha256) { throw 'Assembly do controlador diverge do hash desta execução' }
  Add-Type -Path $pedido.assembly
  $codigo = [PactumProcessoWindows]::Executar($programa.Source, [string[]]$pedido.args, $pedido.cwd, $pedido.marcador)
  exit $codigo
} catch {
  [Console]::Error.WriteLine('PACTUM_JOB_ERRO: ' + $_.Exception.GetBaseException().Message)
  exit 95
}
