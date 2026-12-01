# Validação oficial de shadcn-pactum

**Concluída: código0, saída oficial `Skill is valid!`.** O script oficial não foi modificado e a candidata continua idêntica, inativa e fora das árvores de skills. Zero outras IAs e nenhum MVP.

O quick_validate.py de skill-creator foi executado com Python3.12.7, PyYAML6.0.3 e flags -I/-B/UTF8, a partir de diretório temporário, contra cópia fiel dos quatro arquivos. SHA-256 do validador: `6068513d924ed3559e186dfcdead7439129828dcf402167fd925c06dffbf2806`. O código oficial e uma cópia em evidências conferem byte a byte. [Resultado integral](evidencias/resultado-oficial.json), [script preservado](evidencias/validador-oficial.py), [conferência da candidata](evidencias/conferencia-oficial-e-candidata.json).

## Ambiente temporário e dependência

Venv nova em área ignorada de cache, sem site-packages globais e sem user site. O isolamento é de dependências/execução Python; não é uma VM ou sandbox de arquivos. O validador inspecionado lê metadados/texto e não carrega a candidata como skill ou executa suas instruções. A área temporária foi retida para reprodução, sem instalação global ou mudança persistente de PATH.

Foi obtida somente a wheel CPython3.12/Windows64 de PyYAML6.0.3, com SHA-256 conferido contra os [metadados oficiais PyPI](https://pypi.org/pypi/PyYAML/6.0.3/json). A instalação ocorreu offline dentro da venv, sem dependências transitivas, com hashes obrigatórios, sem cache compartilhado pip e com configuração pip desabilitada por NUL. Não foi atualizado pip global nem alterado pacote do projeto.

[Proveniência da wheel](evidencias/wheel-proveniencia.json), [requirements com hash](evidencias/requirements.txt), [criação da venv](evidencias/venv-criacao.json), [instalação](evidencias/pip-instalacao.json), [isolamento observado](evidencias/isolamento.json). `pip check` retornou0: [resultado](evidencias/pip-check.json).

Os inventários de pacotes globais dos Python3.12 e3.14 são idênticos antes/depois: [3.12 antes](evidencias/global-3.12-antes.json), [depois](evidencias/global-3.12-depois.json), [3.14 antes](evidencias/global-3.14-antes.json), [depois](evidencias/global-3.14-depois.json). PyYAML e pip importados durante a validação vieram exclusivamente da venv.

## Portão e preservação

C1 completo em cópia limpa: **código0,55,41s,51 testes** (cinco Vitest, seis E2E e40 guardas), sem testes pulados no Windows. Instalação offline pelo launcher obrigatório com Node26.13.1/hash e npm11.19.0 conferidos. [C1](evidencias/c1-resumo.json), [etapas](evidencias/c1-completo.json), [saída](evidencias/c1-completo.log), [npm](evidencias/npm-ci-resumo.json).

Apenas processo/registro-ia.md mudou entre os arquivos anteriores, para registrar a execução real. Os quatro arquivos da candidata e seu manifesto,216 arquivos da preparação original,22 das árvores ativas, quatro da stack e278 evidências anteriores ficaram iguais. Demais fontes, dados, modelos, branding, guardas, configuração e baseline também permanecem iguais. [Delta](evidencias/alteracoes-finais.json), [preservação](evidencias/preservacao-final.json), [Git](evidencias/git-final.json).

Snapshot desta validação: `76514210f7b2adcc7e933339763da0e1949ab2e89239442135886980c4a994c8`. Fontes estáveis: `18344f13fc53532f4febdab22bd144cc6edd57dc92cee60e88c6ed2aae07215e`. HEAD preservado: `bacea4df613425f62887f1e7e1234bf0cdfc35bb`. Sem commit/staging/push/tag/deploy.

Este resultado complementa as tentativas anteriores sem PyYAML, sem reescrevê-las. O helper oficial valida estrutura/metadados e placeholders; seu sucesso não é teste comportamental por modelo, aprovação jurídica, revisão independente ou autorização de ativação. A candidata permanece não ativa e o produto continua bloqueado.
