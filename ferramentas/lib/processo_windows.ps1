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
  # Carrega exatamente os bytes cujo hash foi conferido (sem janela entre conferir e carregar).
  # Assembly IL puro carregado da memória não depende do mapeamento do arquivo no Temp, que o
  # Controle de Aplicativo do Windows bloqueava de forma intermitente (0x800711C7).
  $assemblyBytes = [IO.File]::ReadAllBytes($pedido.assembly)
  $assemblyHasher = [Security.Cryptography.SHA256]::Create()
  try { $digest = [BitConverter]::ToString($assemblyHasher.ComputeHash($assemblyBytes)).Replace('-', '').ToLowerInvariant() }
  finally { $assemblyHasher.Dispose() }
  if ($digest -ne $pedido.sha256) { throw 'Assembly do controlador diverge do hash desta execução' }
  [void][Reflection.Assembly]::Load($assemblyBytes)
  $codigo = [PactumProcessoWindows]::Executar($programa.Source, [string[]]$pedido.args, $pedido.cwd, $pedido.marcador)
  exit $codigo
} catch {
  [Console]::Error.WriteLine('PACTUM_JOB_ERRO: ' + $_.Exception.GetBaseException().Message)
  exit 95
}
