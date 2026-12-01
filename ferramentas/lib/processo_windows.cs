// Controle de ciclo de vida, não sandbox de leitura/escrita ou de rede.
// O processo nasce suspenso e só executa após associação ao Job Object.
using System;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.IO.Pipes;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

public static class PactumProcessoWindows {
    [StructLayout(LayoutKind.Sequential)] struct LimitesBasicos {
        public long tempoProcesso, tempoJob;
        public uint flags;
        public UIntPtr minimo, maximo;
        public uint processos;
        public UIntPtr afinidade;
        public uint prioridade, escalonamento;
    }
    [StructLayout(LayoutKind.Sequential)] struct ContadoresIO {
        public ulong leituras, escritas, outras, bytesLidos, bytesEscritos, outrosBytes;
    }
    [StructLayout(LayoutKind.Sequential)] struct Limites {
        public LimitesBasicos basicos;
        public ContadoresIO io;
        public UIntPtr memoriaProcesso, memoriaJob, picoProcesso, picoJob;
    }
    [StructLayout(LayoutKind.Sequential)] struct Contabilidade {
        public long usuario, kernel, usuarioPeriodo, kernelPeriodo;
        public uint faltas, total, ativos, encerrados;
    }
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] struct Inicializacao {
        public uint cb;
        public string reservado, desktop, titulo;
        public uint x, y, largura, altura, colunas, linhas, preenchimento, flags;
        public ushort mostrar, cbReservado;
        public IntPtr reservado2, entrada, saida, erro;
    }
    [StructLayout(LayoutKind.Sequential)] struct Processo {
        public IntPtr processo, thread;
        public uint pid, tid;
    }
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    static extern IntPtr CreateJobObjectW(IntPtr seguranca, string nome);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool SetInformationJobObject(IntPtr job, int classe, ref Limites info, uint tamanho);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool QueryInformationJobObject(IntPtr job, int classe, out Contabilidade info, uint tamanho, IntPtr retorno);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool AssignProcessToJobObject(IntPtr job, IntPtr processo);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool TerminateJobObject(IntPtr job, uint codigo);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool TerminateProcess(IntPtr processo, uint codigo);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    static extern bool CreateProcessW(string binario, StringBuilder comando, IntPtr segurancaProcesso,
        IntPtr segurancaThread, bool herdar, uint flags, IntPtr ambiente, string cwd,
        ref Inicializacao inicio, out Processo processo);
    [DllImport("kernel32.dll", SetLastError = true)] static extern uint ResumeThread(IntPtr thread);
    [DllImport("kernel32.dll", SetLastError = true)] static extern uint WaitForSingleObject(IntPtr handle, uint timeout);
    [DllImport("kernel32.dll", SetLastError = true)] static extern bool GetExitCodeProcess(IntPtr processo, out uint codigo);
    [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr handle);

    static void Exigir(bool condicao, string etapa) {
        if (!condicao) throw new Win32Exception(Marshal.GetLastWin32Error(), "Job Object indisponível: " + etapa);
    }
    // Regras do argv do Windows; nenhum interpretador de shell é chamado.
    static string Citar(string valor) {
        // CLIs como wsl.exe também interpretam a linha nativa: flags simples
        // precisam permanecer sem aspas. Valores vazios/especiais usam argv CRT.
        if (valor.Length > 0 && valor.IndexOfAny(new char[] { ' ', '\t', '\n', '\r', '"' }) < 0) return valor;
        var texto = new StringBuilder("\""); int barras = 0;
        foreach (char c in valor) {
            if (c == '\\') { barras++; continue; }
            if (c == '"') texto.Append('\\', barras * 2 + 1).Append(c);
            else texto.Append('\\', barras).Append(c);
            barras = 0;
        }
        return texto.Append('\\', barras * 2).Append('"').ToString();
    }
    static IntPtr Cliente(AnonymousPipeServerStream pipe) {
        return new IntPtr(long.Parse(pipe.GetClientHandleAsString()));
    }
    static void EsvaziarJob(IntPtr job) {
        Exigir(TerminateJobObject(job, 1), "encerramento da árvore");
        var tempo = Stopwatch.StartNew();
        while (true) {
            Contabilidade info;
            Exigir(QueryInformationJobObject(job, 1, out info, (uint)Marshal.SizeOf(typeof(Contabilidade)), IntPtr.Zero), "contabilidade");
            if (info.ativos == 0) return;
            if (tempo.ElapsedMilliseconds > 5000) throw new IOException("Job Object ainda possui processos ativos");
            Thread.Sleep(10);
        }
    }
    public static int Executar(string binario, string[] args, string cwd, string marcador) {
        IntPtr job = IntPtr.Zero; Processo filho = new Processo(); bool associado = false;
        using (var entrada = new AnonymousPipeServerStream(PipeDirection.Out, HandleInheritability.Inheritable))
        using (var saida = new AnonymousPipeServerStream(PipeDirection.In, HandleInheritability.Inheritable))
        using (var erro = new AnonymousPipeServerStream(PipeDirection.In, HandleInheritability.Inheritable)) {
            try {
                job = CreateJobObjectW(IntPtr.Zero, null); Exigir(job != IntPtr.Zero, "criação");
                var limites = new Limites(); limites.basicos.flags = 0x2000; // KILL_ON_JOB_CLOSE; sem BREAKAWAY_OK.
                Exigir(SetInformationJobObject(job, 9, ref limites, (uint)Marshal.SizeOf(typeof(Limites))), "limites");
                var inicio = new Inicializacao(); inicio.cb = (uint)Marshal.SizeOf(typeof(Inicializacao));
                inicio.flags = 0x100; inicio.entrada = Cliente(entrada); inicio.saida = Cliente(saida); inicio.erro = Cliente(erro);
                var linha = new StringBuilder(Citar(binario));
                foreach (string arg in args) linha.Append(' ').Append(Citar(arg));
                if (linha.Length >= 32767) throw new ArgumentException("Vetor de argumentos excede o limite Windows");
                Exigir(CreateProcessW(binario, linha, IntPtr.Zero, IntPtr.Zero, true,
                    0x08000004, IntPtr.Zero, cwd, ref inicio, out filho), "CreateProcess suspenso");
                Exigir(AssignProcessToJobObject(job, filho.processo), "associação antes da execução"); associado = true;
                entrada.DisposeLocalCopyOfClientHandle(); saida.DisposeLocalCopyOfClientHandle(); erro.DisposeLocalCopyOfClientHandle();
                // O controlador Node retira só esta primeira linha do protocolo.
                Console.Out.WriteLine(marcador); Console.Out.Flush();
                var copiarSaida = saida.CopyToAsync(Console.OpenStandardOutput());
                var copiarErro = erro.CopyToAsync(Console.OpenStandardError());
                var copiarEntrada = Task.Run(async delegate {
                    try { await Console.OpenStandardInput().CopyToAsync(entrada); }
                    catch (IOException) { }
                    catch (ObjectDisposedException) { }
                    finally { entrada.Dispose(); }
                });
                Exigir(ResumeThread(filho.thread) != 0xffffffff, "retomada");
                Exigir(WaitForSingleObject(filho.processo, 0xffffffff) == 0, "espera");
                uint codigo; Exigir(GetExitCodeProcess(filho.processo, out codigo), "código de término");
                // Mesmo no término normal do pai, nenhum neto pode ficar vivo.
                EsvaziarJob(job);
                Exigir(Task.WaitAll(new Task[] { copiarEntrada, copiarSaida, copiarErro }, 5000), "drenagem dos canais");
                return unchecked((int)codigo);
            } finally {
                if (filho.processo != IntPtr.Zero && !associado) TerminateProcess(filho.processo, 95);
                if (job != IntPtr.Zero) CloseHandle(job);
                if (filho.thread != IntPtr.Zero) CloseHandle(filho.thread);
                if (filho.processo != IntPtr.Zero) CloseHandle(filho.processo);
            }
        }
    }
}
