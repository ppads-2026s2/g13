# User Stories — Sistema Auditório Inteligente

### **US01 — Autenticação de Usuário no Sistema**

* **História:** Como **usuário do sistema** (aluno ou professor), quero realizar o meu login informando o meu RA/E-mail e senha para aceder às funcionalidades do Auditório Inteligente.
* **Objetivo:** Garantir a identificação segura do utilizador e a atribuição correta das permissões do sistema.
* **Benefício:** Proteger os dados dos utilizadores e restringir funcionalidades administrativas apenas a perfis autorizados.
* **Prioridade (MoSCoW):** Must
* **Telas/Fluxos Relacionados:** Tela de Login (`/login`)
* **Critérios de Aceitação:**
* **Fluxo principal:** O utilizador insere um RA ou E-mail válido com a respetiva senha e clica em "ENTRAR", sendo direcionado para o painel principal.
* **Erros e impedimentos:** Se o RA/E-mail ou a senha estiverem incorretos, o sistema exibe a mensagem "Credenciais inválidas".
* **Ausência de dados:** O botão "ENTRAR" fica desabilitado ou valida a presença dos campos obrigatórios se o RA/E-mail ou a senha estiverem em branco.
* **Situação alternativa:** O utilizador pode clicar no link "ESQUECI MINHA SENHA" para iniciar a recuperação do acesso.



---

### **US02 — Realizar Check-in de Presença no Evento**

* **História:** Como **participante (Aluno/João Silva)** ou **operador de entrada**, quero registrar a presença aproximando o crachá ou digitando o RA, para confirmar o meu acesso e presença no evento/palestra.
* **Objetivo:** Permitir a validação rápida da entrada dos alunos no auditório.
* **Benefício:** Evitar filas na entrada e automatizar a contagem e verificação de inscritos no evento em tempo real.
* **Prioridade (MoSCoW):** Must
* **Telas/Fluxos Relacionados:** Tela de Check-in (`/check-in`)
* **Critérios de Aceitação:**
* **Fluxo principal:** O aluno aproxima o crachá ou o operador digita o RA no campo "DIGITE O RA" e clica em "CONTINUAR". O sistema exibe o cartão verde com foto, nome e RA do aluno e contabiliza a presença no contador "PRESENÇA" (ex.: 75/100).
* **Situação alternativa:** Entrada manual do RA quando a leitura aproximada do crachá não funcionar.
* **Erros e impedimentos:** Se o RA digitado não possuir inscrição ativa para a palestra, o sistema apresenta um aviso de impedimento.
* **Diferenças de permissão:** Apenas a tela de validação pode atualizar o status do check-in em tempo real.



---

### **US03 — Criar Novo Evento / Palestra**

* **História:** Como **organizadora (Professora/Prof. Kassia)**, quero cadastrar novos eventos e palestras informando detalhes como título, data, horário, capacidade e vagas, para disponibilizá-los para inscrição.
* **Objetivo:** Registrar eventos no sistema configurando todas as suas regras de ocupação e modalidade.
* **Benefício:** Organizar a agenda do auditório e definir a capacidade limite para evitar superlotamento.
* **Prioridade (MoSCoW):** Must
* **Telas/Fluxos Relacionados:** Tela de Criar Evento (`/criar-evento`)
* **Critérios de Aceitação:**
* **Fluxo principal:** O professor preenche os campos "TÍTULO DO EVENTO", "EVENTO PRINCIPAL" (se aplicável), "DATA", "HORÁRIO", escolhe o tipo ("PRESENCIAL" ou "VIRTUAL"), ajusta a "CAPACIDADE" e "VAGAS" e clica em "SALVAR EVENTO".
* **Regras de negócio:** Se a opção "PERMITIR FILA DE ESPERA" for marcada, o sistema aceitará inscrições excedentes quando as vagas originais se esgotarem.
* **Ausência de dados:** O formulário valida o preenchimento de todos os campos obrigatórios antes de concluir a gravação.



---

### **US04 — Gestão de Inscrições e Lista de Espera**

* **História:** Como **organizadora (Professora/Prof. Kassia)**, quero visualizar o resumo de inscritos de uma palestra, incluindo confirmados, fila de espera e cancelados, para acompanhar a adesão e exportar relatórios.
* **Objetivo:** Acompanhar o número de inscrições ativas e a ocupação da lista de espera.
* **Benefício:** Obter uma visão clara da procura por evento e possibilitar a exportação da listagem para controle externo.
* **Prioridade (MoSCoW):** Should
* **Telas/Fluxos Relacionados:** Tela de Inscrições (`/inscricoes`)
* **Critérios de Aceitação:**
* **Fluxo principal:** Ao selecionar uma palestra no menu suspenso "EVENTO", o sistema exibe os contadores em blocos (ex.: 75 Confirmados, 15 Fila de Espera, 10 Cancelados) e a lista dos alunos correspondentes.
* **Pesquisa/Filtro:** O utilizador pode pesquisar alunos pelo nome/RA no campo "BUSCAR INSCRITO".
* **Ação secundária:** Clicar em "EXPORTAR LISTA" faz o download do arquivo com os inscritos da palestra selecionada.



---

### **US05 — Monitoramento de Presença em Tempo Real**

* **História:** Como **organizadora (Professora/Prof. Kassia)**, quero visualizar em tempo real a taxa e os últimos check-ins realizados no auditório, para controlar o fluxo de entrada durante o evento.
* **Objetivo:** Acompanhar o preenchimento do auditório enquanto as pessoas entram.
* **Benefício:** Facilitar a tomada de decisão em tempo real (ex.: iniciar a palestra quando atingir a taxa mínima ou liberar a fila de espera).
* **Prioridade (MoSCoW):** Should
* **Telas/Fluxos Relacionados:** Tela de Presença (`/presenca`)
* **Critérios de Aceitação:**
* **Fluxo principal:** Apresenta a barra de progresso visual de "PRESENÇA GERAL" (ex.: 75 / 100 PRESENTES) e a lista "ÚLTIMOS CHECK-INS" atualizada com o horário exato da leitura.
* **Ação de detalhamento:** Botão "VER LISTA COMPLETA" direciona para o relatório integral de presença daquela palestra.



---

### **US06 — Upload de Evidências do Evento**

* **História:** Como **organizadora (Professora/Prof. Kassia)**, quero enviar fotos e registros do evento realizado, para armazenar evidências das atividades executadas no auditório.
* **Objetivo:** Registrar o histórico fotográfico e comprovações de realização do evento.
* **Benefício:** Centralizar registros e facilitar a prestação de contas de auditoria ou relatórios institucionais.
* **Prioridade (MoSCoW):** Could
* **Telas/Fluxos Relacionados:** Tela de Evidências do Evento (`/evidencias`)
* **Critérios de Aceitação:**
* **Fluxo principal:** O professor seleciona a palestra, clica ou arrasta imagens para a área "CLIQUE OU ARRASTE FOTOS AQUI", visualiza a pré-exibição na lista "FOTOS ENVIADAS" e clica em "SALVAR EVIDÊNCIAS".
* **Situações alternativas:** Permitir a exclusão de uma foto já enviada clicando no ícone da lixeira ao lado da imagem.



---

### **US07 — Geração de Relatórios Consolidados**

* **História:** Como **organizadora (Professora/Prof. Kassia)**, quero gerar relatórios de desempenho dos eventos com indicadores e gráficos da taxa de presença, para avaliar o engajamento e exportar em PDF.
* **Objetivo:** Consolidação de métricas periódicas sobre o uso do auditório e adesão aos eventos.
* **Benefício:** Apresentar relatórios executivos para a gestão acadêmica com um clique.
* **Prioridade (MoSCoW):** Should
* **Telas/Fluxos Relacionados:** Tela de Relatórios (`/relatorios`)
* **Critérios de Aceitação:**
* **Fluxo principal:** Seleção do "TIPO DE RELATÓRIO" e do "PERÍODO" (Data de início até Data final/Horário).
* **Exibição de métricas:** Apresenta os quadros gerais: "TOTAL DE EVENTOS", "TOTAL DE INSCRITOS" e "TOTAL DE PRESENÇAS", além do gráfico visual "TAXA DE PRESENÇA".
* **Exportação:** Clicar no botão "GERAR RELATÓRIO (PDF)" faz o download do documento compilado.
