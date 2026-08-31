# Documento de Casos de Uso — Sistema Auditório Inteligente

Este documento detalha os fluxos principais e alternativos (extensões) dos casos de uso do sistema.

---

## UC01 — Autenticar Usuário
**Ator:** Usuário (Aluno ou Professor)  
**Objetivo:** Permitir que o usuário acesse o sistema de acordo com suas permissões.

**Fluxo normal:**
1. Usuário acessa a tela de Login.
2. Usuário informa seu RA/E-mail.
3. Usuário informa sua senha.
4. Usuário seleciona "ENTRAR".
5. Sistema valida as credenciais.
6. Sistema identifica o perfil do usuário.
7. Sistema direciona o usuário para o painel principal.

**Extensões:**
* **2a** — Se o RA/E-mail estiver vazio, sistema solicita o preenchimento.
* **3a** — Se a senha estiver vazia, sistema solicita o preenchimento.
* **5a** — Se as credenciais forem inválidas, sistema exibe "Credenciais inválidas".
* **5b** — Se o usuário selecionar "ESQUECI MINHA SENHA", sistema inicia o processo de recuperação de senha.

---

## UC02 — Realizar Check-in
**Ator:** Participante ou Operador de Entrada  
**Objetivo:** Registrar a presença de um participante no evento.

**Fluxo normal:**
1. Operador acessa a tela de Check-in.
2. Participante aproxima o crachá do leitor.
3. Sistema identifica o RA do participante.
4. Sistema verifica a inscrição do participante no evento.
5. Sistema exibe foto, nome e RA do participante.
6. Sistema registra a presença.
7. Sistema atualiza o contador de presença.

**Extensões:**
* **2a** — Se a leitura do crachá não funcionar, operador informa manualmente o RA.
* **4a** — Se o participante não possuir inscrição ativa, sistema informa que a entrada não pode ser validada.
* **4b** — Se o participante já tiver realizado check-in, sistema informa que a presença já foi registrada.

---

## UC03 — Criar Evento/Palestra
**Ator:** Organizadora/Professor  
**Objetivo:** Cadastrar um novo evento no sistema.

**Fluxo normal:**
1. Professor acessa a tela Criar Evento.
2. Professor informa o título do evento.
3. Professor informa o evento principal, se aplicável.
4. Professor informa a data.
5. Professor informa o horário.
6. Professor seleciona o tipo do evento.
7. Professor informa a capacidade.
8. Professor informa a quantidade de vagas.
9. Professor define se haverá fila de espera.
10. Professor seleciona "SALVAR EVENTO".
11. Sistema valida os dados.
12. Sistema cadastra o evento.
13. Sistema disponibiliza o evento para inscrição.

**Extensões:**
* **9a** — Se a fila de espera estiver habilitada, sistema permite inscrições após o preenchimento das vagas.
* **11a** — Se algum campo obrigatório estiver vazio, sistema solicita o preenchimento.

---

## UC04 — Gerenciar Inscrições
**Ator:** Organizadora/Professor  
**Objetivo:** Consultar e acompanhar os inscritos de uma palestra.

**Fluxo normal:**
1. Organizadora acessa a tela Inscrições.
2. Organizadora seleciona uma palestra.
3. Sistema apresenta a quantidade de confirmados.
4. Sistema apresenta a quantidade de pessoas na fila de espera.
5. Sistema apresenta a quantidade de cancelados.
6. Sistema apresenta a lista de alunos.
7. Organizadora pode pesquisar um aluno pelo nome ou RA.
8. Organizadora seleciona "EXPORTAR LISTA".
9. Sistema gera o arquivo com os inscritos.
10. Sistema realiza o download do arquivo.

**Extensões:**
* **2a** — Se nenhuma palestra for selecionada, sistema solicita a seleção de um evento.
* **7a** — Se não houver aluno correspondente à pesquisa, sistema informa que nenhum inscrito foi encontrado.

---

## UC05 — Monitorar Presença
**Ator:** Organizadora/Professor  
**Objetivo:** Acompanhar os check-ins realizados durante o evento.

**Fluxo normal:**
1. Organizadora acessa a tela Presença.
2. Sistema apresenta a quantidade total de presentes.
3. Sistema apresenta a capacidade total do evento.
4. Sistema calcula e exibe a taxa de presença.
5. Sistema apresenta os últimos check-ins realizados.
6. A cada novo check-in, sistema atualiza os dados.
7. Organizadora seleciona "VER LISTA COMPLETA", se desejar.
8. Sistema direciona para a lista completa de presença.

**Extensões:**
* **6a** — Se um novo check-in for realizado, o contador e a lista de últimos check-ins são atualizados em tempo real.

---

## UC06 — Enviar Evidências do Evento
**Ator:** Organizadora/Professor  
**Objetivo:** Armazenar fotos e registros que comprovem a realização do evento.

**Fluxo normal:**
1. Organizadora acessa a tela Evidências.
2. Organizadora seleciona uma palestra.
3. Organizadora seleciona ou arrasta as fotos para a área de upload.
4. Sistema apresenta uma prévia das fotos.
5. Organizadora verifica as fotos.
6. Organizadora seleciona "SALVAR EVIDÊNCIAS".
7. Sistema armazena as fotos associadas ao evento.

**Extensões:**
* **3a** — Se o arquivo não for uma imagem válida, sistema rejeita o arquivo.
* **5a** — Se uma foto estiver incorreta, organizadora pode excluí-la utilizando o ícone da lixeira.
* **6a** — Se nenhuma foto tiver sido adicionada, sistema solicita que pelo menos uma evidência seja selecionada.

---

## UC07 — Gerar Relatório
**Ator:** Organizadora/Professor  
**Objetivo:** Gerar um relatório consolidado sobre os eventos.

**Fluxo normal:**
1. Organizadora acessa a tela Relatórios.
2. Organizadora seleciona o tipo de relatório.
3. Organizadora informa a data inicial.
4. Organizadora informa a data final.
5. Sistema consulta os dados dos eventos no período.
6. Sistema calcula o total de eventos.
7. Sistema calcula o total de inscritos.
8. Sistema calcula o total de presenças.
9. Sistema apresenta a taxa de presença.
10. Sistema apresenta os dados em gráficos.
11. Organizadora seleciona "GERAR RELATÓRIO (PDF)".
12. Sistema gera o relatório.
13. Sistema disponibiliza o PDF para download.

**Extensões:**
* **3a** — Se a data inicial não for informada, sistema solicita o preenchimento.
* **4a** — Se a data final for anterior à data inicial, sistema informa que o período é inválido.
* **5a** — Se não houver eventos no período selecionado, sistema informa que não existem dados para o relatório.
