# User Stories — Sistema Auditório Inteligente

## US01 — Realizar Login no Sistema
* **História:** Como usuário (aluno ou professor), quero me autenticar com meu RA/E-mail e senha para acessar os recursos do sistema com segurança.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Login
* **Critérios de aceitação:**
  * **Fluxo principal:** O sistema valida o RA/senha e redireciona o usuário para o painel correspondente ao seu perfil.
  * **Erros e impedimentos:** Exibir "Credenciais inválidas" se os dados não constarem na base.
  * **Ausência de dados:** Desabilitar o botão "Entrar" até que RA e senha sejam preenchidos.

## US02 — Recuperar Senha de Acesso
* **História:** Como usuário, quero solicitar a redefinição da minha senha para recuperar o acesso à minha conta caso a esqueça.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Recuperação de Senha
* **Critérios de aceitação:**
  * **Fluxo principal:** O sistema envia um e-mail com link de redefinição após a confirmação do RA/E-mail.
  * **Erros e impedimentos:** Se o RA não existir, exibir "Usuário não encontrado".

## US03 — Encerrar Sessão (Logout)
* **História:** Como usuário autenticado, quero sair da minha conta para garantir que ninguém acesse meus dados indevidamente.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Menu Principal / Header
* **Critérios de aceitação:**
  * **Fluxo principal:** O token de acesso é invalidado e o usuário retorna à tela de login.

## US04 — Cadastrar Novo Evento
* **História:** Como organizadora, quero registrar o título, data, horário e tipo do evento para publicá-lo no sistema.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Criar Evento
* **Critérios de aceitação:**
  * **Fluxo principal:** Os dados são salvos e o evento passa a constar na lista de próximos eventos.
  * **Ausência de dados:** Impedir o salvamento se campos obrigatórios (título, data, horário) estiverem vazios.

## US05 — Definir Capacidade e Vagas
* **História:** Como organizadora, quero estabelecer o limite máximo de participantes para evitar superlotação no auditório.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Criar Evento
* **Critérios de aceitação:**
  * **Regras de negócio:** O número de vagas não pode exceder a capacidade física máxima cadastrada para o local.
  * **Erros e impedimentos:** Exibir aviso se a organizadora tentar inserir um valor negativo.

## US06 — Habilitar Fila de Espera
* **História:** Como organizadora, quero ativar uma fila de espera para permitir que alunos manifestem interesse após as vagas esgotarem.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Criar Evento
* **Critérios de aceitação:**
  * **Situações alternativas:** Se habilitada, o botão de inscrição do aluno muda de "Inscrição" para "Entrar na Fila" quando as vagas chegam a zero.

## US07 — Editar Dados do Evento
* **História:** Como organizadora, quero alterar informações de um evento programado para corrigir erros ou atualizar horários.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Detalhes do Evento
* **Critérios de aceitação:**
  * **Fluxo principal:** As novas informações são salvas e refletidas no painel dos alunos inscritos.
  * **Regras de negócio:** Não é possível editar eventos que já ocorreram.

## US08 — Cancelar Evento
* **História:** Como organizadora, quero cancelar um evento ativo para impedir novas inscrições e avisar os participantes.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Detalhes do Evento
* **Critérios de aceitação:**
  * **Fluxo principal:** O status do evento muda para "Cancelado" e todas as inscrições ativas são invalidadas.

## US09 — Visualizar Eventos Disponíveis
* **História:** Como aluno, quero ver a lista de palestras abertas para escolher de quais desejo participar.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Painel do Aluno (Dashboard)
* **Critérios de aceitação:**
  * **Fluxo principal:** Exibição de cards com título, data e vagas disponíveis, ordenados cronologicamente.

## US10 — Realizar Inscrição em Palestra
* **História:** Como aluno, quero confirmar minha participação em um evento para reservar minha vaga.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Detalhes do Evento (Visão Aluno)
* **Critérios de aceitação:**
  * **Fluxo principal:** A vaga é descontada do total e o aluno recebe o status "Confirmado".
  * **Erros e impedimentos:** O botão fica desabilitado se o aluno já estiver inscrito.

## US11 — Ingressar na Fila de Espera
* **História:** Como aluno, quero me cadastrar na fila de espera de eventos lotados para ter a chance de participar se alguém desistir.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Detalhes do Evento (Visão Aluno)
* **Critérios de aceitação:**
  * **Regras de negócio:** O aluno é posicionado sequencialmente na fila, visualizando sua posição (ex: 3º da fila).

## US12 — Cancelar Minha Inscrição
* **História:** Como aluno, quero cancelar minha inscrição em um evento que não poderei ir para liberar a vaga a outro colega.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Painel do Aluno / Minhas Inscrições
* **Critérios de aceitação:**
  * **Fluxo principal:** O status da inscrição muda para "Cancelada" e o contador de vagas disponíveis aumenta em 1.

## US13 — Promoção Automática da Fila de Espera
* **História:** Como aluno na fila, quero ser promovido automaticamente caso uma vaga seja liberada para não precisar monitorar o sistema.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Processamento de Background (Sem tela específica)
* **Critérios de aceitação:**
  * **Regras de negócio:** Quando uma inscrição confirmada é cancelada, o primeiro aluno da fila de espera assume a vaga e o status muda para "Confirmado".

## US14 — Visualizar Resumo de Inscritos
* **História:** Como organizadora, quero visualizar os contadores de confirmados, fila de espera e cancelados para gerenciar a adesão ao evento.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Inscrições
* **Critérios de aceitação:**
  * **Fluxo principal:** O sistema apresenta a tabela de alunos inscritos separada por abas ou status (Confirmado, Fila, Cancelado).

## US15 — Buscar Inscrito Específico
* **História:** Como organizadora, quero pesquisar um aluno pelo nome ou RA para verificar rapidamente o status da sua inscrição.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Inscrições
* **Critérios de aceitação:**
  * **Situações alternativas:** Se o aluno não for encontrado, exibir a mensagem "Nenhum resultado correspondente".

## US16 — Remover Inscrito Manualmente
* **História:** Como organizadora, quero poder excluir a inscrição de um aluno se houver algum impedimento administrativo.
* **Prioridade inicial:** Could
* **Telas/Fluxos relacionados:** Tela de Inscrições
* **Critérios de aceitação:**
  * **Diferenças de permissão:** Apenas perfis de Professor/Organizadora visualizam o ícone de exclusão na linha da tabela do aluno.

## US17 — Exportar Lista de Presença
* **História:** Como organizadora, quero exportar a lista de inscritos em formato CSV ou Excel para controles externos ou offline.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Inscrições
* **Critérios de aceitação:**
  * **Fluxo principal:** O clique inicia o download de um arquivo contendo Nome, RA e Status de todos os inscritos na palestra.

## US18 — Check-in via Leitura de Crachá
* **História:** Como operador de entrada, quero que o sistema registre a presença do aluno automaticamente ao aproximar o crachá do leitor RFID/Código de Barras para agilizar a entrada.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Check-in
* **Critérios de aceitação:**
  * **Fluxo principal:** O leitor insere o RA, o sistema valida a inscrição confirmada e altera o status para "Presente".

## US19 — Check-in Manual por RA
* **História:** Como operador de entrada, quero digitar o RA do aluno caso o crachá não funcione ou tenha sido esquecido.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Check-in
* **Critérios de aceitação:**
  * **Situações alternativas:** O operador clica no campo de texto, insere o RA e seleciona "Continuar", obtendo o mesmo resultado da leitura física.

## US20 — Bloqueio de Entrada Sem Inscrição
* **História:** Como operador de entrada, quero que o sistema exiba um aviso de erro se um aluno não inscrito tentar acessar o evento.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Check-in
* **Critérios de aceitação:**
  * **Erros e impedimentos:** O sistema exibe um card vermelho com a mensagem "Acesso Negado: Inscrição não encontrada".

## US21 — Bloqueio de Check-in Duplicado
* **História:** Como operador de entrada, quero ser alertado se um crachá for passado mais de uma vez para não adulterar os relatórios.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Check-in
* **Critérios de aceitação:**
  * **Regras de negócio:** A segunda tentativa de leitura do mesmo RA exibe um aviso amarelo informando "Presença já registrada".

## US22 — Exibir Informações no Check-in
* **História:** Como operador de entrada, quero ver a foto e o nome do aluno na tela ao bipar o crachá para confirmar a identidade de quem está entrando.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Check-in
* **Critérios de aceitação:**
  * **Fluxo principal:** Um cartão verde com a foto, nome e RA é exibido brevemente após o check-in bem-sucedido.

## US23 — Registro de Saída (Check-out)
* **História:** Como operador, quero registrar a saída de um aluno que deixar o evento antes do fim para manter a contagem de ocupação real.
* **Prioridade inicial:** Could
* **Telas/Fluxos relacionados:** Tela de Check-in (Modo Saída)
* **Critérios de aceitação:**
  * **Fluxo principal:** O sistema desconta o aluno do contador de "Presentes Atuais", liberando espaço físico no auditório.

## US24 — Acompanhar Barra de Ocupação
* **História:** Como organizadora, quero visualizar uma barra de progresso em tempo real indicando a lotação atual do auditório para tomar decisões logísticas.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Presença
* **Critérios de aceitação:**
  * **Fluxo principal:** A barra mostra a fração (Ex: 85/100) e a porcentagem preenchida, atualizando sem necessidade de recarregar a página.

## US25 — Acompanhar Feed de Entradas
* **História:** Como organizadora, quero ver uma lista atualizada em tempo real com os últimos alunos que fizeram check-in.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Presença
* **Critérios de aceitação:**
  * **Fluxo principal:** A lista exibe o nome e a hora exata da entrada (HH:MM:SS) dos últimos 5 alunos.

## US26 — Receber Alerta de Lotação Máxima
* **História:** Como organizadora, quero que a interface sinalize visualmente quando o auditório atingir 100% de ocupação para parar de permitir entradas.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Presença / Tela de Check-in
* **Critérios de aceitação:**
  * **Regras de negócio:** O contador de presença adota a cor vermelha e as telas de check-in emitem um aviso de lotação atingida.

## US27 — Encerrar Período de Entrada
* **História:** Como organizadora, quero bloquear manualmente novos check-ins para impedir a entrada de atrasados.
* **Prioridade inicial:** Could
* **Telas/Fluxos relacionados:** Tela de Presença
* **Critérios de aceitação:**
  * **Situações alternativas:** O botão "Encerrar Entrada" bloqueia as telas dos operadores, rejeitando qualquer leitura de crachá posterior.

## US28 — Fazer Upload de Evidências Fotográficas
* **História:** Como organizadora, quero enviar fotos da palestra finalizada para arquivar registros do evento.
* **Prioridade inicial:** Could
* **Telas/Fluxos relacionados:** Tela de Evidências
* **Critérios de aceitação:**
  * **Fluxo principal:** A organizadora arrasta imagens para a zona de upload e o sistema exibe miniaturas das fotos enviadas.
  * **Erros e impedimentos:** Rejeitar arquivos que não sejam .JPG, .PNG ou .JPEG, exibindo "Formato inválido".

## US29 — Excluir Evidência
* **História:** Como organizadora, quero deletar uma foto enviada por engano antes de salvar a galeria.
* **Prioridade inicial:** Could
* **Telas/Fluxos relacionados:** Tela de Evidências
* **Critérios de aceitação:**
  * **Fluxo principal:** O clique no ícone de lixeira remove a imagem da visualização e da fila de envio.

## US30 — Gerar Relatório de Taxa de Presença
* **História:** Como organizadora, quero visualizar um comparativo entre o número de inscritos e o total de presentes (no-show) para avaliar o engajamento do evento.
* **Prioridade inicial:** Must
* **Telas/Fluxos relacionados:** Tela de Relatórios
* **Critérios de aceitação:**
  * **Fluxo principal:** O sistema processa os check-ins versus inscrições confirmadas e exibe o percentual consolidado.

## US31 — Visualizar Gráficos por Período
* **História:** Como organizadora, quero estipular uma data inicial e final para ver a performance agregada de múltiplos eventos em um gráfico.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Relatórios
* **Critérios de aceitação:**
  * **Ausência de dados:** Se não houver palestras no período, exibir mensagem "Não existem dados para o relatório neste intervalo".

## US32 — Exportar Relatório Consolidado (PDF)
* **História:** Como organizadora, quero baixar um documento PDF com os gráficos e totais do semestre para apresentar à coordenação.
* **Prioridade inicial:** Should
* **Telas/Fluxos relacionados:** Tela de Relatórios
* **Critérios de aceitação:**
  * **Fluxo principal:** O sistema gera um documento formatado com os resumos estatísticos exibidos em tela e inicia o download.
