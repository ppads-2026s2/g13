# G13 — Auditório Inteligente

Projeto da disciplina **Práticas Profissionais em Análise e Desenvolvimento de Sistemas (PPADS) — 2026/2**, Faculdade de Computação e Informática (FCI) — Mackenzie.

O **Auditório Inteligente** apoia a organização dos eventos acadêmicos da FCI: cadastro de campus, espaços, eventos e sessões sem conflito de uso das salas, catálogo para os alunos, inscrições com controle de vagas e fila de espera, e gestão das inscrições pela organização.

* **Organizador:** cadastra campus, os espaços (prédio e sala) de cada campus, eventos e sessões (com controle de conflito de uso do espaço) e gerencia as inscrições.
* **Participante:** encontra sessões no catálogo, faz a inscrição (ou entra na fila de espera), cancela e acompanha tudo em "Minhas inscrições".

## Sumário

1. [Documentação](#1-documentação)
2. [Entregas](#2-entregas)
3. [Tecnologias](#3-tecnologias)
4. [Funcionalidades](#4-funcionalidades)
5. [Regras de negócio no banco](#5-regras-de-negócio-no-banco)
6. [Configuração do Supabase](#6-configuração-do-supabase)
7. [Executar localmente](#7-executar-localmente)
8. [Publicação](#8-publicação)
9. [Roteiro de demonstração](#9-roteiro-de-demonstração)
10. [Estrutura do repositório](#10-estrutura-do-repositório)
11. [Segurança](#11-segurança)

## 1. Documentação

| Documento | Conteúdo |
| :--- | :--- |
| [Visão e Escopo](docs/visao_escopo.md) | Contexto, stakeholders, funcionalidades e regras de negócio |
| [User Stories](docs/user-stories.md) | Histórias de usuário com critérios de aceitação e prioridades |
| [Modelo de Domínio](docs/modelo-dominio.md) | Conceitos, atributos e associações do domínio |
| [Casos de Uso](docs/casos-de-uso.md) | Fluxos dos casos de uso e situação de implementação |
| [Arquitetura](docs/arquitetura.md) | Decisões de arquitetura, tecnologias, modelo de dados e controle de conflitos |

**Protótipo:** https://canva.link/snz706b9ur5e42s

**Site publicado:** _cole aqui a URL do Netlify depois da publicação (ex.: `https://auditorio-g13.netlify.app`)_

## 2. Entregas

| Tag | Conteúdo |
| :--- | :--- |
| `SPRINT1` | Visão, user stories, modelo de domínio e casos de uso |
| `SPRINT2` | Arquitetura e cadastro de campus, espaços, eventos e sessões com controle de conflitos |
| `SPRINT3` | Autenticação, catálogo, inscrições, fila de espera e gestão de inscrições |
| `SPRINT4` | Perfil monitor/voluntário (presença pelo RA), formulário de presença EaD, materiais, certificados emitidos pelo organizador e relatórios (inscritos x sem inscrição) |

## 3. Tecnologias

- HTML, CSS e JavaScript (ES Modules, sem framework)
- Supabase: PostgreSQL (dados e regras de negócio), Supabase Auth (login) e Supabase Storage (materiais)
- jsPDF e qrcode-generator (certificado em PDF com QR Code de verificação)
- Netlify (publicação do site estático)

## 4. Funcionalidades

### Navegação
- Menu lateral com as telas de cada perfil:
  - **Aluno:** Catálogo, Minhas inscrições, Meus certificados
  - **Organizador:** as telas do aluno + **Gestão** (Campus, Espaços, Eventos, Sessões, Inscrições) e **Resultados** (Materiais, Certificados, Relatórios)
  - **Monitor / voluntário:** apenas **Registrar presença**
- No computador, o botão ☰ recolhe o menu para só ícones; no celular, o menu abre como gaveta

### Sprint 2 — Campus, espaços, eventos e sessões (organizador)
- Cadastro, edição e exclusão de campus, espaços, eventos e sessões
- Cada campus reúne vários espaços (prédio e sala); na sessão, o organizador escolhe o campus e o sistema lista só os espaços daquele campus
- Conflito de uso: duas sessões não podem ocupar o mesmo espaço em horários sobrepostos
- Quadro de ocupação do espaço na data escolhida
- Vagas limitadas à capacidade do espaço; sessão dentro do período do evento

### Sprint 3 — Encontrar atividades e reservar vaga
| Funcionalidade | Como funciona |
| :--- | :--- |
| **Autenticação e permissões** | Login e cadastro por e-mail e senha (Supabase Auth). Toda conta nova é **participante**; o perfil **organizador** é concedido pela coordenação. Cada perfil vê no menu lateral apenas as telas permitidas, e o banco bloqueia operações não autorizadas (RLS). |
| **Catálogo com filtros** | Sessões futuras em cards, com busca por texto, filtro por evento, período (de/até) e "somente com vagas". |
| **Inscrição e cancelamento por sessão** | Botão "Inscrever-se" no catálogo; cancelamento no catálogo ou em "Minhas inscrições" (até o início da sessão). |
| **Controle de capacidade** | As inscrições confirmadas nunca passam das vagas da sessão, mesmo com muitos alunos ao mesmo tempo (a sessão é bloqueada durante a inscrição). |
| **Prevenção de duplicidade** | Um participante não pode ter duas inscrições ativas na mesma sessão (verificação na função e índice único no banco). |
| **Fila de espera com promoção automática** | Sessão lotada → o aluno entra na fila e vê sua posição. Quando alguém cancela (ou o organizador aumenta as vagas), o primeiro da fila é confirmado automaticamente. |
| **Minhas inscrições** | Resumo (confirmadas, na fila, canceladas), próximas sessões com a situação e histórico. |
| **Gerenciamento das inscrições** | Organizador escolhe o evento e a sessão, vê a ocupação de cada sessão, a lista de inscritos (com posição na fila), filtra, busca, cancela inscrições e exporta CSV. |

### Sprint 4 — Presença, materiais, certificados e relatórios
| Funcionalidade | Como funciona |
| :--- | :--- |
| **Perfil monitor / voluntário** | Novo tipo de login. A pessoa cria a conta em "Criar conta" e o organizador libera o acesso em **Certificados → Monitores / voluntários** (pelo RA). O monitor vê só a tela **Registrar presença**. |
| **Presença dos inscritos** | No dia da palestra (do início até 24 h após o término), o monitor escolhe a palestra, digita o **RA** do aluno e clica em **Confirmar presença**. O organizador não registra presença. |
| **Não inscritos que compareceram** | O monitor registra pelo RA do mesmo jeito; o sistema marca **"Sem inscrição"** e essa diferença aparece nos relatórios. |
| **Alunos EaD (TV Mackenzie / MackPlay)** | Após a palestra, o aluno recebe o link do formulário (`?presenca-ead=<sessão>`, copiado em **Certificados → Alunos**) ou usa o botão **Confirmar presença** em "Minhas inscrições". Ele marca "Confirmo que assisti" e envia. O formulário fica aberto por 7 dias. |
| **Modalidade do aluno** | No cadastro o aluno escolhe **presencial** ou **EaD**; a escolha fica travada e só o organizador altera. Cada aluno só vê e só se inscreve nas palestras da sua modalidade. |
| **Materiais** | O organizador publica slides, fotos e links por sessão. Slides podem ficar liberados só para quem teve presença confirmada; fotos viram galeria. |
| **Certificados** | Só o organizador emite: **Certificados → Alunos** (presença confirmada pelo monitor ou formulário; um a um ou "emitir pendentes"), **Palestrantes** e **Voluntários**. Depois de emitido, o certificado aparece em **Meus certificados** do aluno, com PDF, botão **Adicionar ao LinkedIn** e verificação pública em `?certificado=AI-XXXX-XXXX`. |
| **Relatórios** | Indicadores do evento (inscritos, presenças, presentes **inscritos x sem inscrição**, comparecimento, certificados), tabela por sessão e lista de **participantes** com a situação de cada aluno (presente inscrito, presente sem inscrição, inscrito ausente, fila, cancelou), filtros, CSV e impressão. |

## 5. Regras de negócio no banco

| Regra | Mecanismo |
| :--- | :--- |
| RN01 — sem sobreposição de sessões no mesmo espaço | Constraint de exclusão `conflito_horario_sessao` |
| RN02 — vagas ≤ capacidade do espaço | Trigger `validar_sessao` |
| RN03 — confirmadas ≤ vagas | Função `inscrever_sessao` (com bloqueio da sessão) e trigger que impede reduzir vagas abaixo das confirmadas |
| RN04 — sem vagas → fila (se habilitada) | Função `inscrever_sessao` |
| RN05 — promoção pela ordem de entrada | Função `promover_fila` (chamada ao cancelar e ao aumentar vagas) |
| RN06 — sem inscrição duplicada | Função `inscrever_sessao` + índice único `inscricao_ativa_unica` |
| RN12 — aluno não se inscreve em sessões sobrepostas no mesmo dia | Função `inscrever_sessao` |
| RN13 — aluno só participa de sessões da sua modalidade | Função `inscrever_sessao` + coluna `perfis.modalidade` (só o organizador altera) |
| RN14 — presença presencial registrada só pelo monitor (RA), do início até 24 h após o término | Função `registrar_presenca_monitor` |
| RN15 — participante sem inscrição também é registrado, marcado como "sem inscrição" | Coluna `presencas.inscrito` + relatórios |
| RN16 — aluno EaD confirma no formulário, do término até 7 dias depois | Função `confirmar_presenca_ead` |
| RN17 — só o organizador emite certificados, apenas para presença confirmada; código único e verificável | Funções `emitir_certificado_aluno`, `emitir_certificados_sessao` e `verificar_certificado` |
| Permissões | Row Level Security: participante só lê o catálogo e as próprias inscrições; organizador gerencia tudo |

## 6. Configuração do Supabase

### 6.1 Banco de dados
Abra o **SQL Editor** do Supabase, cole todo o `projeto_espacos_eventos_supabase/supabase.sql` e clique em **Run**. É o único script do projeto e pode ser executado mais de uma vez (preserva os dados das versões anteriores). Ele:

- cria ou atualiza as tabelas, regras, funções e permissões;
- confirma automaticamente o e-mail de toda conta nova (não é preciso clicar em link de confirmação);
- cria apenas as contas dos professores organizadores abaixo, com a senha `teste123`. Campus, espaços, eventos e sessões começam vazios, e os alunos criam a própria conta pelo site ("Criar conta" na tela de login).

| Perfil | Nome | E-mail |
| :--- | :--- | :--- |
| Organizador | Tomaz Sasaki | `1147148@mackenzie.br` |
| Organizador | Kassya Andrade | `1078681@mackenzie.br` |
| Organizador | Regiane Moreno | `1085926@mackenzie.br` |

> Recomenda-se trocar a senha após o primeiro acesso ("Esqueci minha senha" na tela de login).

### 6.2 Autenticação
Em **Authentication → Sign In / Providers → Email**, mantenha **Email** habilitado. Não é preciso mexer em **Confirm email**: o `supabase.sql` já confirma o e-mail de toda conta nova.

Em **Authentication → URL Configuration**:
- **Site URL:** a URL publicada da aplicação (ex.: `https://auditorio-g13.netlify.app`).
- **Redirect URLs:** adicione a mesma URL (usada no link de recuperação de senha).

### 6.3 Tornar outra conta organizadora
1. Crie a conta normalmente pela aplicação ("Criar conta" na tela de login); ela nasce como participante.
2. No SQL Editor, execute:
   ```sql
   update public.perfis set tipo = 'organizador' where email = 'email-da-conta@exemplo.com';
   ```
3. Saia e entre novamente: o grupo **Gestão** aparece no menu lateral.

> Para que um professor já entre como organizador ao criar a conta, inclua o e-mail dele na lista `organizadores_autorizados` (seção 8 do `supabase.sql`) e execute o script de novo.

### 6.4 URL e chave
Em `projeto_espacos_eventos_supabase/js/config.js`, configure `SUPABASE_URL` e `SUPABASE_ANON_KEY` (Project Settings → API). Use apenas a chave pública (anon/publishable); nunca a `service_role`.

## 7. Executar localmente

Abra o `projeto_espacos_eventos_supabase/index.html` com o **Live Server** do VS Code (ex.: `http://127.0.0.1:5500/`).
Como o código usa ES Modules, abrir o arquivo direto (`file://`) não funciona.

## 8. Publicação

A aplicação é um site estático; os dados ficam no Supabase.

- **Netlify ligado ao GitHub (recomendado):** Add new site → Import an existing project → GitHub → escolha o repositório. Em **Publish directory**, informe `projeto_espacos_eventos_supabase` (deixe *Build command* vazio) → Deploy. Cada `git push` atualiza o site.
- **Netlify sem GitHub:** em *Sites*, arraste a pasta `projeto_espacos_eventos_supabase` para a área "Deploy manually". Para atualizar, arraste a pasta de novo.
- **GitHub Pages (repositório público):** Settings → Pages → branch `main`, pasta `/ (root)`. O site fica em `https://<organização>.github.io/<repositório>/projeto_espacos_eventos_supabase/`.

Depois de publicar, coloque a URL no **Site URL** do Supabase (item 6.2).

> Projetos gratuitos do Supabase pausam após alguns dias sem uso. Antes de uma apresentação, abra o painel e clique em **Restore project** se estiver pausado.

## 9. Roteiro de demonstração

O banco começa vazio, então a demonstração parte do cadastro (entre com uma conta de organizador).

**Campus e espaços (organizador)**
1. Menu **Campus** → cadastre um campus (ex.: "Campus Higienópolis", Rua da Consolação, 930).
2. Menu **Espaços** → o campus novo já vem selecionado → cadastre o "Auditório" (prédio 31, sala 201, capacidade 120) e o "Laboratório 12" (prédio 31, sala 012, capacidade 30).
3. Menu **Eventos** → cadastre o evento (ex.: "Semana da FCI") com o período.

**Sessões e conflito de espaço (organizador)**
1. Menu **Sessões** → escolha o evento e o campus → a lista de espaços mostra só os espaços daquele campus.
2. Agende a "Palestra de Segurança" no Auditório, 14:00–16:00, e o "Workshop de Git" no Laboratório 12 com apenas **2 vagas**.
3. Tente outra sessão no Auditório, no mesmo dia, das 15:00 às 17:00 → o quadro de ocupação marca o conflito e o sistema recusa ao salvar.
4. Mude para 16:00–18:00 → aceito.

**Inscrição e fila (participantes)** — crie duas ou três contas de aluno em "Criar conta" (janelas anônimas ajudam)
1. Aluno A e aluno B se inscrevem no "Workshop de Git" (2 vagas) → confirmados.
2. Aluno C abre o catálogo → a sessão aparece como lotada → "Entrar na fila de espera" → posição 1º.
3. Aluno A cancela em "Minhas inscrições" → aluno C é confirmado automaticamente.
4. Organizador abre o menu **Inscrições** → evento e sessão → vê confirmados, fila e cancelados; exporta o CSV.

**Presença, EaD e certificados (Sprint 4)**
1. Crie em "Criar conta": um aluno **presencial**, um aluno **EaD** e uma conta para o **monitor**.
2. Organizador → **Certificados → Monitores / voluntários** → digite o RA do monitor → **Dar acesso de monitor**.
3. Organizador cria uma sessão presencial e uma **EaD** (com o link do MackPlay); os alunos se inscrevem antes do início.
4. No horário da palestra, o monitor entra → **Registrar presença** → digita o RA do aluno inscrito e o de um aluno **não inscrito** → a lista mostra "Inscrito" e "Sem inscrição".
5. Depois do término, o aluno EaD abre o link do formulário (ou **Confirmar presença** em "Minhas inscrições") → marca "Confirmo que assisti" → envia.
6. Organizador → **Certificados → Alunos** → escolhe a sessão → **Emitir certificados pendentes**.
7. Aluno → **Meus certificados** → baixar PDF / LinkedIn / verificar.
8. Organizador → **Relatórios** → indicadores, participantes (filtro "Presentes — sem inscrição") e CSV.

## 10. Estrutura do repositório

    g13/
    ├── README.md                  # este arquivo
    ├── docs/                      # visão, user stories, modelo de domínio, casos de uso, arquitetura
    └── projeto_espacos_eventos_supabase/
        ├── index.html             # telas: login, catálogo, minhas inscrições e gestão
        ├── style.css              # estilo visual
        ├── supabase.sql           # tabelas, regras, funções, permissões e contas dos organizadores
        └── js/
            ├── main.js            # inicialização, menu lateral por perfil, login/logout
            ├── config.js          # conexão com o Supabase
            ├── estado.js          # dados compartilhados e avisos entre telas
            ├── utils.js           # formatação, mensagens, CSV
            ├── auth.js            # entrar, criar conta, recuperar senha, sair
            ├── catalogo.js        # catálogo com filtros
            ├── minhas-inscricoes.js
            ├── inscricoes-api.js  # inscrever e cancelar (chama as funções do banco)
            ├── gestao-inscricoes.js
            ├── campus.js          # CRUD de campus
            ├── espacos.js         # CRUD de espaços (prédio e sala de um campus)
            ├── eventos.js
            ├── sessoes.js         # CRUD de sessões (presencial/EaD), conflito e ocupação
            ├── presenca.js        # tela do monitor: presença pelo RA
            ├── ead.js             # formulário de confirmação de presença EaD
            ├── materiais.js       # publicação e acesso aos materiais
            ├── certificados.js    # PDF, LinkedIn e verificação pública
            ├── pessoas.js         # certificados dos alunos, palestrantes, voluntários, monitores e modalidade
            ├── relatorios.js      # relatórios de inscrições, presenças e participação
            ├── modal.js           # janela modal

## 11. Segurança

- O acesso aos dados exige login; visitantes não leem nem alteram nada.
- As permissões são aplicadas no banco (RLS), não apenas escondendo botões.
- Inscrições e cancelamentos só acontecem pelas funções do banco, que aplicam todas as regras.
- Presenças e certificados só são gravados pelas funções do banco: só o monitor registra presença presencial, só o próprio aluno EaD confirma a sua e só o organizador emite certificados e vê os relatórios.
