<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Auditório Inteligente — catálogo de eventos da FCI, inscrições com fila de espera e gestão de espaços, eventos e sessões.">
  <title>Auditório Inteligente — Eventos da FCI</title>
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='46' fill='%23e31d23'/%3E%3Ccircle cx='50' cy='50' r='36' fill='%23fff'/%3E%3Cpath d='M26 73V28h12l12 25 12-25h12v45H62V43L52 64h-4L38 43v30z' fill='%23e31d23'/%3E%3C/svg%3E">
  <!-- Google Fonts: Montserrat -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <!-- ===================================================== -->
  <!-- Tela de carregamento inicial                          -->
  <!-- ===================================================== -->
  <div id="tela-carregando" class="tela-carregando">Carregando…</div>

  <!-- ===================================================== -->
  <!-- Tela de autenticação (entrar / criar conta)           -->
  <!-- ===================================================== -->
  <section id="tela-autenticacao" class="auth-wrapper" hidden>
    <div class="auth-card">
      <div class="auth-marca">
        <svg class="brand-logo" viewBox="0 0 100 100" width="64" height="64" aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="#e31d23"/>
          <circle cx="50" cy="50" r="36" fill="#ffffff"/>
          <path d="M 26 73 V 28 H 38 L 50 53 L 62 28 H 74 V 73 H 62 V 43 L 52 64 H 48 L 38 43 V 73 Z" fill="#e31d23"/>
        </svg>
        <h1>AUDITÓRIO<br>INTELIGENTE</h1>
        <p>SEJA BEM-VINDO(A)!</p>
      </div>

      <nav class="auth-abas">
        <button type="button" class="auth-aba active" data-auth="entrar">Entrar</button>
        <button type="button" class="auth-aba" data-auth="cadastrar">Criar conta</button>
      </nav>

      <div id="auth-mensagem" class="mensagem" hidden></div>

      <form id="form-login" class="auth-form">
        <label class="form-group">
          <span class="label-text">E-MAIL</span>
          <input id="login-email" type="email" required autocomplete="email" placeholder="seu.email@mackenzie.br" class="custom-input">
        </label>
        <label class="form-group">
          <span class="label-text">SENHA</span>
          <input id="login-senha" type="password" required autocomplete="current-password" placeholder="Sua senha" class="custom-input">
        </label>
        <button type="button" id="esqueci-senha" class="link-button">Esqueci minha senha</button>
        <button class="btn-red btn-bloco" type="submit">ENTRAR</button>
      </form>

      <form id="form-cadastro" class="auth-form" hidden>
        <label class="form-group">
          <span class="label-text">NOME COMPLETO</span>
          <input id="cadastro-nome" type="text" required maxlength="120" autocomplete="name" placeholder="Seu nome" class="custom-input">
        </label>
        <label class="form-group">
          <span class="label-text">RA (OPCIONAL PARA CONVIDADOS)</span>
          <input id="cadastro-ra" type="text" maxlength="20" inputmode="numeric" placeholder="Ex.: 10412345" class="custom-input">
        </label>
        <label class="form-group">
          <span class="label-text">E-MAIL</span>
          <input id="cadastro-email" type="email" required autocomplete="email" placeholder="seu.email@mackenzie.br" class="custom-input">
        </label>
        <label class="form-group">
          <span class="label-text">SENHA (MÍNIMO 6 CARACTERES)</span>
          <input id="cadastro-senha" type="password" required minlength="6" autocomplete="new-password" class="custom-input">
        </label>
        <label class="form-group">
          <span class="label-text">CONFIRMAR SENHA</span>
          <input id="cadastro-senha2" type="password" required minlength="6" autocomplete="new-password" class="custom-input">
        </label>
        <button class="btn-red btn-bloco" type="submit">CRIAR CONTA</button>
        <p class="auth-nota">Novas contas são criadas como <strong>participante</strong>. O perfil de organizador é concedido pela coordenação.</p>
      </form>
    </div>
  </section>

  <!-- ===================================================== -->
  <!-- Aplicação (após o login)                              -->
  <!-- ===================================================== -->
  <div id="app" class="app-shell" hidden>
    <!-- Barra de navegação lateral: abre as telas do sistema.
         data-perfil="organizador" = visível só para organizadores -->
    <aside class="sidebar" id="sidebar">
      <button type="button" class="sidebar-toggle" id="sidebar-toggle" title="Recolher/expandir menu" aria-label="Recolher ou expandir o menu" aria-controls="sidebar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        <span class="nav-label">Menu</span>
      </button>

      <nav class="sidebar-nav" aria-label="Navegação principal">
        <p class="nav-grupo">Eventos</p>
        <button type="button" class="nav-item" data-tab="catalogo" title="Catálogo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span class="nav-label">Catálogo</span>
        </button>
        <button type="button" class="nav-item" data-tab="minhas-inscricoes" title="Minhas inscrições">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a3 3 0 0 0 0 6v3a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3a3 3 0 0 0 0-6V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="m9 12 2 2 4-4"/></svg>
          <span class="nav-label">Minhas inscrições</span>
        </button>

        <p class="nav-grupo" data-perfil="organizador">Gestão</p>
        <button type="button" class="nav-item" data-tab="campus" data-perfil="organizador" title="Campus">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/><path d="M9 10h.01M15 10h.01"/></svg>
          <span class="nav-label">Campus</span>
        </button>
        <button type="button" class="nav-item" data-tab="espacos" data-perfil="organizador" title="Espaços">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17"/><path d="M14 12h.01"/></svg>
          <span class="nav-label">Espaços</span>
        </button>
        <button type="button" class="nav-item" data-tab="eventos" data-perfil="organizador" title="Eventos">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22V4a1 1 0 0 1 1-1h11l-2 4 2 4H5"/></svg>
          <span class="nav-label">Eventos</span>
        </button>
        <button type="button" class="nav-item" data-tab="sessoes" data-perfil="organizador" title="Sessões">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
          <span class="nav-label">Sessões</span>
        </button>
        <button type="button" class="nav-item" data-tab="gestao-inscricoes" data-perfil="organizador" title="Inscrições">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>
          <span class="nav-label">Inscrições</span>
        </button>
      </nav>
    </aside>
    <div class="sidebar-fundo" id="sidebar-fundo"></div>

    <!-- Área Principal de Conteúdo -->
    <div class="main-wrapper">
      <!-- Cabeçalho Superior -->
      <header class="top-header">
        <button type="button" class="menu-mobile" id="menu-mobile" aria-label="Abrir menu" aria-controls="sidebar">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
        <div class="header-brand">
          <svg class="brand-logo" viewBox="0 0 100 100" width="46" height="46" aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="#e31d23"/>
          <circle cx="50" cy="50" r="36" fill="#ffffff"/>
          <path d="M 26 73 V 28 H 38 L 50 53 L 62 28 H 74 V 73 H 62 V 43 L 52 64 H 48 L 38 43 V 73 Z" fill="#e31d23"/>
        </svg>
          <div class="brand-text">
            <span class="title">AUDITÓRIO</span>
            <span class="subtitle">INTELIGENTE</span>
          </div>
        </div>

        <h1 class="page-title" id="titulo-pagina">EVENTOS DA FCI</h1>

        <div class="user-profile">
          <div class="avatar-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="#9ba3af"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
          </div>
          <div class="user-info">
            <span class="user-name" id="usuario-nome"></span>
            <span class="perfil-badge" id="usuario-perfil"></span>
          </div>
          <button type="button" id="botao-sair" class="btn-small-outline">Sair</button>
        </div>
      </header>

      <!-- Conteúdo do Painel -->
      <main class="content-container">
        <div id="mensagem" class="mensagem" hidden></div>


        <!-- ===================================================== -->
        <!-- Aba: Catálogo                                         -->
        <!-- ===================================================== -->
        <section id="catalogo" class="tab-content">
          <div class="card shadow-card">
            <div class="section-header">
              <h2>CATÁLOGO DE SESSÕES</h2>
              <button class="btn-small-outline" id="atualizar-catalogo">Atualizar</button>
            </div>

            <div class="filtros-grid">
              <label class="form-group filtro-busca">
                <span class="label-text">BUSCAR</span>
                <input id="filtro-busca" type="search" placeholder="Título, evento ou local" class="custom-input">
              </label>
              <label class="form-group">
                <span class="label-text">EVENTO</span>
                <select id="filtro-catalogo-evento" class="custom-input">
                  <option value="">Todos os eventos</option>
                </select>
              </label>
              <label class="form-group">
                <span class="label-text">DE</span>
                <input id="filtro-data-de" type="date" class="custom-input">
              </label>
              <label class="form-group">
                <span class="label-text">ATÉ</span>
                <input id="filtro-data-ate" type="date" class="custom-input">
              </label>
            </div>

            <div class="filtros-rodape">
              <label class="checkbox-group">
                <input id="filtro-com-vagas" type="checkbox">
                <span>Somente sessões com vagas</span>
              </label>
              <button type="button" class="link-button" id="limpar-filtros">Limpar filtros</button>
              <span class="texto-secundario" id="contador-catalogo"></span>
            </div>
          </div>

          <div id="lista-catalogo" class="catalogo-grid"></div>
        </section>

        <!-- ===================================================== -->
        <!-- Aba: Minhas inscrições                                -->
        <!-- ===================================================== -->
        <section id="minhas-inscricoes" class="tab-content">
          <div class="card shadow-card">
            <div class="section-header">
              <h2>MINHAS INSCRIÇÕES</h2>
              <button class="btn-small-outline" id="atualizar-minhas">Atualizar</button>
            </div>
            <div id="resumo-minhas" class="resumo-grid"></div>
          </div>

          <div class="card shadow-card">
            <div class="section-header">
              <h2>PRÓXIMAS SESSÕES</h2>
            </div>
            <div id="lista-minhas-ativas" class="table-responsive"></div>
          </div>

          <div class="card shadow-card">
            <div class="section-header">
              <h2>HISTÓRICO</h2>
              <span class="texto-secundario">Inscrições canceladas e sessões já realizadas</span>
            </div>
            <div id="lista-minhas-historico" class="table-responsive"></div>
          </div>
        </section>

        <!-- ===================================================== -->
        <!-- Aba: Espaços Físicos                                  -->
        <!-- ===================================================== -->
        <section id="campus" class="tab-content">
          <div class="card shadow-card">
            <h2 id="titulo-form-campus">CADASTRAR CAMPUS</h2>
            <form id="form-campus">
              <input type="hidden" id="campus-id">

              <div class="form-grid">
                <label class="form-group">
                  <span class="label-text">NOME DO CAMPUS</span>
                  <input id="nome-campus" type="text" required maxlength="100" placeholder="Ex.: Campus Higienópolis" class="custom-input">
                </label>

                <label class="form-group">
                  <span class="label-text">ENDEREÇO</span>
                  <input id="endereco-campus" type="text" required maxlength="200" placeholder="Ex.: Rua da Consolação, 930 — São Paulo/SP" class="custom-input">
                </label>
              </div>

              <div class="form-actions">
                <button class="btn-red" type="submit">SALVAR CAMPUS</button>
                <button class="btn-outline" type="button" id="cancelar-campus" hidden>CANCELAR EDIÇÃO</button>
              </div>
            </form>
          </div>

          <div class="card shadow-card">
            <div class="section-header">
              <h2>CAMPUS CADASTRADOS</h2>
              <button class="btn-small-outline" id="atualizar-campus">Atualizar</button>
            </div>
            <div id="lista-campus" class="table-responsive"></div>
          </div>
        </section>

        <section id="espacos" class="tab-content">
          <div class="card shadow-card">
            <h2 id="titulo-form-espaco">CADASTRAR ESPAÇO</h2>
            <form id="form-espaco">
              <input type="hidden" id="espaco-id">

              <div class="form-grid">
                <label class="form-group">
                  <span class="label-text">CAMPUS</span>
                  <select id="campus-espaco" class="custom-input" required>
                    <option value="">Selecione um campus</option>
                  </select>
                  <small id="dica-campus-espaco" class="field-hint"></small>
                </label>

                <label class="form-group">
                  <span class="label-text">NOME DO ESPAÇO (OPCIONAL)</span>
                  <input id="nome-espaco" type="text" maxlength="100" placeholder="Ex.: Auditório Prédio 31" class="custom-input">
                </label>

                <div class="form-row-3">
                  <label class="form-group">
                    <span class="label-text">NÚMERO DO PRÉDIO</span>
                    <input id="numero-predio" type="text" required maxlength="30" placeholder="Ex.: 31" class="custom-input">
                  </label>

                  <label class="form-group">
                    <span class="label-text">SALA</span>
                    <input id="sala" type="text" required maxlength="50" placeholder="Ex.: 101" class="custom-input">
                  </label>

                  <label class="form-group">
                    <span class="label-text">CAPACIDADE MÁXIMA</span>
                    <input id="capacidade" type="number" min="1" required placeholder="Ex.: 50" class="custom-input">
                  </label>
                </div>
              </div>

              <div class="form-actions">
                <button class="btn-red" type="submit">SALVAR ESPAÇO</button>
                <button class="btn-outline" type="button" id="cancelar-espaco" hidden>CANCELAR EDIÇÃO</button>
              </div>
            </form>
          </div>

          <div class="card shadow-card">
            <div class="section-header">
              <h2>ESPAÇOS CADASTRADOS</h2>
              <div class="section-actions">
                <select id="filtro-campus-espaco" class="filter-select" title="Filtrar por campus">
                  <option value="">Todos os campus</option>
                </select>
                <button class="btn-small-outline" id="atualizar-espacos">Atualizar</button>
              </div>
            </div>
            <div id="lista-espacos" class="table-responsive"></div>
          </div>
        </section>

        <!-- ===================================================== -->
        <!-- Aba: Eventos                                          -->
        <!-- ===================================================== -->
        <section id="eventos" class="tab-content">
          <div class="card shadow-card">
            <h2 id="titulo-form-evento">CADASTRAR EVENTO</h2>
            <form id="form-evento">
              <input type="hidden" id="evento-id">

              <div class="form-grid">
                <label class="form-group full-width">
                  <span class="label-text">TÍTULO DO EVENTO</span>
                  <input id="nome-evento" type="text" required maxlength="150" placeholder="Ex.: Semana da FCI" class="custom-input">
                </label>

                <label class="form-group">
                  <span class="label-text">DATA DE INÍCIO</span>
                  <input id="data-inicio-evento" type="date" required class="custom-input">
                </label>

                <label class="form-group">
                  <span class="label-text">DATA DE TÉRMINO</span>
                  <input id="data-fim-evento" type="date" required class="custom-input">
                </label>

                <label class="form-group full-width">
                  <span class="label-text">DESCRIÇÃO</span>
                  <textarea id="descricao-evento" rows="3" maxlength="500" placeholder="Descrição do evento" class="custom-input custom-textarea"></textarea>
                </label>
              </div>

              <div class="hint-box">
                O evento define o período geral. As palestras e atividades são cadastradas como <strong>sessões</strong>, cada uma com seu espaço, horário e vagas, sempre dentro desse período.
              </div>

              <div class="form-actions">
                <button class="btn-red" type="submit">SALVAR EVENTO</button>
                <button class="btn-outline" type="button" id="cancelar-evento" hidden>CANCELAR EDIÇÃO</button>
              </div>
            </form>
          </div>

          <div class="card shadow-card">
            <div class="section-header">
              <h2>EVENTOS CADASTRADOS</h2>
              <button class="btn-small-outline" id="atualizar-eventos">Atualizar</button>
            </div>
            <div id="lista-eventos" class="table-responsive"></div>
          </div>
        </section>

        <!-- ===================================================== -->
        <!-- Aba: Sessões                                          -->
        <!-- ===================================================== -->
        <section id="sessoes" class="tab-content">
          <div class="card shadow-card">
            <h2 id="titulo-form-sessao">CADASTRAR SESSÃO</h2>
            <form id="form-sessao">
              <input type="hidden" id="sessao-id">

              <!-- 1. Evento e local -->
              <fieldset class="form-secao">
                <legend class="form-secao-titulo"><span class="form-secao-num">1</span> Evento e local</legend>
                <div class="grid-3">
                  <label class="form-group">
                    <span class="label-text">EVENTO</span>
                    <select id="evento-sessao" class="custom-input" required>
                      <option value="">Selecione um evento</option>
                    </select>
                    <small id="dica-evento-sessao" class="field-hint"></small>
                  </label>

                  <label class="form-group">
                    <span class="label-text">CAMPUS</span>
                    <select id="campus-sessao" class="custom-input" required>
                      <option value="">Selecione um campus</option>
                    </select>
                    <small id="dica-campus-sessao" class="field-hint"></small>
                  </label>

                  <label class="form-group">
                    <span class="label-text">ESPAÇO (PRÉDIO E SALA)</span>
                    <select id="espaco-sessao" class="custom-input" required disabled>
                      <option value="">Selecione primeiro o campus</option>
                    </select>
                    <small id="dica-vagas-sessao" class="field-hint"></small>
                  </label>
                </div>
              </fieldset>

              <!-- 2. Detalhes da sessão -->
              <fieldset class="form-secao">
                <legend class="form-secao-titulo"><span class="form-secao-num">2</span> Detalhes da sessão</legend>
                <div class="grid-2-1">
                  <label class="form-group">
                    <span class="label-text">TÍTULO DA SESSÃO</span>
                    <input id="titulo-sessao" type="text" required maxlength="150" placeholder="Ex.: Palestra de Segurança" class="custom-input">
                  </label>

                  <label class="form-group">
                    <span class="label-text">VAGAS TOTAIS</span>
                    <input id="vagas-sessao" type="number" min="1" required placeholder="Ex.: 80" class="custom-input">
                  </label>

                  <label class="form-group full-width">
                    <span class="label-text">DESCRIÇÃO (OPCIONAL)</span>
                    <textarea id="descricao-sessao" rows="2" maxlength="500" placeholder="Descrição da palestra/atividade" class="custom-input custom-textarea"></textarea>
                  </label>

                  <label class="checkbox-group full-width">
                    <input id="fila-sessao" type="checkbox" checked>
                    <span>Permitir fila de espera quando as vagas acabarem</span>
                  </label>
                </div>
              </fieldset>

              <!-- 3. Data e horário -->
              <fieldset class="form-secao">
                <legend class="form-secao-titulo"><span class="form-secao-num">3</span> Data e horário</legend>
                <div class="grid-3">
                  <label class="form-group">
                    <span class="label-text">DATA</span>
                    <input id="data-sessao" type="date" required class="custom-input">
                  </label>

                  <label class="form-group">
                    <span class="label-text">HORÁRIO DE INÍCIO</span>
                    <input id="inicio-sessao" type="time" required class="custom-input">
                  </label>

                  <label class="form-group">
                    <span class="label-text">HORÁRIO DE TÉRMINO</span>
                    <input id="fim-sessao" type="time" required class="custom-input">
                  </label>
                </div>
              </fieldset>

              <!-- Ocupação do espaço escolhido na data escolhida (mostra os horários já alocados) -->
              <div id="agenda-espaco" class="agenda-box" hidden></div>

              <div class="hint-box">
                Um espaço pode receber várias sessões, mas nunca duas no mesmo horário. As vagas não podem ultrapassar a capacidade do espaço, e a data precisa estar dentro do período do evento.
              </div>

              <div class="form-actions">
                <button class="btn-red" type="submit">SALVAR SESSÃO</button>
                <button class="btn-outline" type="button" id="cancelar-sessao" hidden>CANCELAR EDIÇÃO</button>
              </div>
            </form>
          </div>

          <div class="card shadow-card">
            <div class="section-header">
              <h2>SESSÕES CADASTRADAS</h2>
              <div class="section-actions">
                <select id="filtro-evento-sessao" class="filter-select" title="Filtrar por evento">
                  <option value="">Todos os eventos</option>
                </select>
                <button class="btn-small-outline" id="atualizar-sessoes">Atualizar</button>
              </div>
            </div>
            <div id="lista-sessoes" class="table-responsive"></div>
          </div>
        </section>

        <!-- ===================================================== -->
        <!-- Aba: Gerenciamento de inscrições (organizador)        -->
        <!-- ===================================================== -->
        <section id="gestao-inscricoes" class="tab-content">
          <div class="card shadow-card">
            <div class="section-header">
              <h2>GERENCIAR INSCRIÇÕES</h2>
              <button class="btn-small-outline" id="atualizar-gestao">Atualizar</button>
            </div>

            <div class="form-grid">
              <label class="form-group">
                <span class="label-text">EVENTO</span>
                <select id="gestao-evento" class="custom-input">
                  <option value="">Selecione um evento</option>
                </select>
              </label>
              <label class="form-group">
                <span class="label-text">SESSÃO</span>
                <select id="gestao-sessao" class="custom-input" disabled>
                  <option value="">Todas as sessões do evento</option>
                </select>
              </label>
            </div>

            <div id="gestao-resumo" class="resumo-grid gestao-resumo"></div>
          </div>

          <div class="card shadow-card" id="gestao-card-sessoes" hidden>
            <div class="section-header">
              <h2>OCUPAÇÃO POR SESSÃO</h2>
            </div>
            <div id="gestao-tabela-sessoes" class="table-responsive"></div>
          </div>

          <div class="card shadow-card" id="gestao-card-inscritos" hidden>
            <div class="section-header">
              <h2>INSCRITOS</h2>
              <div class="section-actions">
                <select id="gestao-filtro-status" class="filter-select" title="Filtrar por situação">
                  <option value="">Todas as situações</option>
                  <option value="confirmada">Confirmadas</option>
                  <option value="fila">Fila de espera</option>
                  <option value="cancelada">Canceladas</option>
                </select>
                <input id="gestao-busca" type="search" class="filter-select" placeholder="Buscar nome, RA ou e-mail">
                <button class="btn-small-outline" id="gestao-exportar">Exportar CSV</button>
              </div>
            </div>
            <div id="gestao-lista-inscritos" class="table-responsive"></div>
          </div>
        </section>
      </main>

      <!-- Rodapé -->
      <footer class="app-footer">
        Projeto acadêmico — HTML, CSS, JavaScript e Supabase
      </footer>
    </div>
  </div>

  <!-- SCRIPT DE EXECUÇÃO DO PROJETO -->
  <script type="module" src="js/main.js"></script>
</body>
</html>
