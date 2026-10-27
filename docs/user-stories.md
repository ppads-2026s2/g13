# User Stories — Auditório Inteligente

Conjunto inicial de user stories do Auditório Inteligente, derivadas do documento [Visão e Escopo](visao_escopo.md), para validação com os stakeholders.

## Protótipo

**Canva:** https://canva.link/snz706b9ur5e42s

---

## US01 — Entrar no sistema

**Como** usuário (participante, organizador ou diretoria), **quero** entrar com meu RA ou e-mail e senha **para** acessar as funções do meu perfil com segurança.

**Critérios de aceitação**

* **Fluxo principal:** ao informar RA/e-mail e senha válidos e clicar em "Entrar", o sistema abre a tela inicial do perfil: o painel de eventos para o participante e o menu de gestão para o organizador e a diretoria.
* **Erros:** com RA/e-mail ou senha incorretos, o sistema exibe "Credenciais inválidas" e mantém o usuário na tela de login.
* **Ausência de dados:** o botão "Entrar" fica desabilitado enquanto RA/e-mail e senha não estiverem preenchidos.
* **Permissões:** o participante não vê no menu as opções de gestão (espaços, eventos, check-in, relatórios). Se acessar uma dessas telas diretamente, o sistema mostra "Acesso não permitido".
* **Situação alternativa:** o usuário pode sair do sistema a qualquer momento pelo menu do perfil, voltando à tela de login.

**Prioridade:** Must
**Telas/fluxos:** Login → Painel de eventos (participante) ou Menu de gestão (organizador); estado "Credenciais inválidas"; estado "Acesso não permitido".

---

## US02 — Recuperar senha

**Como** usuário, **quero** redefinir minha senha **para** voltar a acessar o sistema caso a esqueça.

**Critérios de aceitação**

* **Fluxo principal:** em "Esqueci minha senha", o usuário informa o RA/e-mail e o sistema confirma que as instruções de redefinição foram enviadas.
* **Erros:** se o RA/e-mail não estiver cadastrado, o sistema exibe "Usuário não encontrado".
* **Ausência de dados:** o botão "Enviar" fica desabilitado sem RA/e-mail.
* **Situação alternativa:** o usuário pode voltar ao login sem redefinir a senha.

**Prioridade:** Should
**Telas/fluxos:** Login → Recuperar senha → confirmação; estado "Usuário não encontrado".

---

## US03 — Cadastrar campus e espaço físico

**Como** organizador, **quero** cadastrar os campus e, dentro de cada um, as salas e auditórios com sua capacidade **para** que as sessões só sejam marcadas em espaços compatíveis com o público e eu encontre os espaços pelo campus.

**Critérios de aceitação**

* **Fluxo principal:** o organizador cadastra o campus (nome e endereço). Depois, escolhe o campus em uma lista de seleção e informa nome do espaço (opcional), número do prédio, sala e capacidade máxima e clica em "Salvar". O espaço aparece na lista de espaços cadastrados, com o campus.
* **Situação alternativa:** o organizador filtra a lista de espaços por campus.
* **Erros:** campus com nome repetido ou a mesma sala no mesmo prédio do campus são recusados; um campus com espaços não pode ser excluído.
* **Situação alternativa:** o organizador pode cadastrar um espaço virtual (Teams/Meet), informando plataforma e link, sem capacidade física.
* **Situação alternativa:** o organizador pode editar ou desativar um espaço da lista.
* **Erros:** capacidade igual a zero ou negativa é recusada com a mensagem "Informe uma capacidade maior que zero".
* **Regra de negócio:** um espaço com sessões agendadas não pode ser excluído, apenas desativado para novas sessões.
* **Ausência de dados:** sem espaços cadastrados, a lista mostra "Nenhum espaço cadastrado" e um botão para cadastrar o primeiro.
* **Permissões:** apenas organizadores acessam esta tela.

**Prioridade:** Must
**Telas/fluxos:** Campus (formulário + lista); Espaços (formulário com seleção de campus + lista com filtro); estado de erro de capacidade; estado de lista vazia.

---

## US04 — Criar evento

**Como** organizador, **quero** criar um evento com título, descrição, tipo e período **para** reunir as sessões que farão parte dele (ex.: as palestras da STI).

**Critérios de aceitação**

* **Fluxo principal:** o organizador informa título, descrição, tipo (palestra, oficina, workshop, hackathon, seminário etc.), data de início e data de término e clica em "Salvar evento". O evento aparece na lista de eventos, ainda sem sessões.
* **Situação alternativa:** um evento de sessão única (ex.: um AI Talks) pode ser criado com início e término no mesmo dia.
* **Erros:** se a data de término for anterior à de início, o sistema exibe "A data de término deve ser igual ou posterior à de início".
* **Ausência de dados:** o sistema não salva sem título e período e destaca os campos obrigatórios vazios.
* **Permissões:** apenas organizadores criam eventos.

**Prioridade:** Must
**Telas/fluxos:** Criar evento → Lista de eventos → Criar sessão; estado de erro de período; estado de campos obrigatórios.

---

## US05 — Agendar sessão sem conflito de espaço

**Como** organizador, **quero** agendar uma sessão de um evento em um espaço, com data, horário e vagas, **para** que nunca haja duas atividades na mesma sala ao mesmo tempo.

**Critérios de aceitação**

* **Fluxo principal:** o organizador escolhe o evento e o campus (o sistema lista só os espaços daquele campus), informa título da sessão, modalidade (presencial ou virtual), espaço, data, horário de início, horário de término e vagas, e indica se haverá fila de espera. Ao salvar, a sessão aparece na lista de sessões do evento e no painel dos participantes.
* **Regra de negócio (RN01):** se já existir sessão no mesmo espaço com horário sobreposto, o sistema recusa e informa qual sessão ocupa o espaço e em que horário. Sessões encostadas (ex.: 14h–16h e 16h–18h) são permitidas.
* **Regra de negócio (RN02):** em sessões presenciais, as vagas não podem ultrapassar a capacidade do espaço. O sistema sugere a capacidade como valor de vagas. Sessões virtuais não têm esse limite.
* **Regra de negócio:** a data da sessão precisa estar dentro do período do evento.
* **Erros:** horário de término anterior ou igual ao de início é recusado.
* **Ausência de dados:** se o campus escolhido não tiver espaços, o sistema avisa que é preciso cadastrá-los antes de agendar sessões (menu Espaços).
* **Permissões:** apenas organizadores agendam sessões; o participante não vê essa opção no menu.

**Prioridade:** Must
**Telas/fluxos:** Lista de eventos → Criar sessão → Lista de sessões; estado "Conflito de horário"; estado "Vagas acima da capacidade"; estado "Campus sem espaços".

---

## US06 — Consultar disponibilidade de espaços

**Como** organizador, **quero** ver quais espaços estão livres em uma data, horário e capacidade **para** escolher a sala certa antes de agendar a sessão.

**Critérios de aceitação**

* **Fluxo principal:** ao informar data, horário de início, horário de término e público esperado, o sistema lista somente os espaços livres nesse intervalo e com capacidade suficiente.
* **Situação alternativa:** ao escolher um espaço da lista, o formulário da sessão já vem preenchido com o espaço, a data e os horários.
* **Ausência de dados:** se nenhum espaço atender aos critérios, o sistema exibe "Nenhum espaço disponível para esse horário e capacidade".
* **Permissões:** apenas organizadores consultam a disponibilidade de espaços.

**Prioridade:** Should
**Telas/fluxos:** Criar sessão (busca de espaços disponíveis); estado "Nenhum espaço disponível".

---

## US07 — Editar ou cancelar sessão

**Como** organizador, **quero** alterar ou cancelar uma sessão **para** corrigir erros ou tratar imprevistos, como a ausência do palestrante.

**Critérios de aceitação**

* **Fluxo principal:** o organizador altera os dados da sessão e salva. As mudanças aparecem para os participantes inscritos no painel e em "Minhas inscrições".
* **Situação alternativa:** ao cancelar a sessão, após confirmação, o status passa a "Cancelada", novas inscrições são bloqueadas e as inscrições existentes ficam como canceladas.
* **Regra de negócio:** a edição passa pelas mesmas validações da US05 (conflito, capacidade, período).
* **Regra de negócio:** sessões já realizadas não podem ser editadas nem canceladas.
* **Erros:** reduzir as vagas abaixo do número de inscritos confirmados é recusado com uma mensagem informando quantos confirmados existem.
* **Permissões:** apenas organizadores editam ou cancelam sessões.

**Prioridade:** Should
**Telas/fluxos:** Lista de sessões → Detalhes da sessão (organizador) → Editar; diálogo de confirmação de cancelamento.

---

## US08 — Consultar o painel de eventos

**Como** participante, **quero** ver a programação de eventos da FCI **para** saber o que vai acontecer, quando e onde, e escolher do que participar.

**Critérios de aceitação**

* **Fluxo principal:** o painel mostra as próximas sessões em ordem cronológica, com título, evento, data, horário, local (campus, prédio e sala, ou "Online") e situação das vagas (disponíveis, últimas vagas, lotado com fila, esgotado).
* **Situação alternativa:** o participante pode filtrar por tipo (palestra, oficina, workshop etc.), por evento e por período.
* **Situação alternativa:** ao clicar em uma sessão, abre-se a tela de detalhes com descrição, local e botão de inscrição.
* **Ausência de dados:** sem sessões futuras (ou nenhum resultado no filtro), o painel exibe "Nenhum evento programado para este período".
* **Regra de negócio:** sessões canceladas ou já realizadas não aparecem como disponíveis para inscrição.

**Prioridade:** Must
**Telas/fluxos:** Painel de eventos → Detalhes da sessão (participante); estado de filtro sem resultados.

---

## US09 — Inscrever-se em uma sessão

**Como** participante, **quero** me inscrever em uma sessão **para** reservar minha vaga.

**Critérios de aceitação**

* **Fluxo principal:** na tela de detalhes, ao clicar em "Inscrever-se", a inscrição fica "Confirmada", o número de vagas disponíveis diminui em 1 e a sessão passa a aparecer em "Minhas inscrições".
* **Regra de negócio:** os dados do participante (nome, RA, unidade) vêm do cadastro; não é preciso digitá-los de novo.
* **Regra de negócio (RN06):** se o participante já estiver inscrito, o botão aparece como "Você já está inscrito" e fica desabilitado.
* **Regra de negócio (RN12):** se o participante já tiver inscrição ativa em outra sessão no mesmo dia com horário sobreposto, o botão aparece como "Conflito de horário", desabilitado, com o aviso "Você já está inscrito em <sessão> das HH:MM às HH:MM". Sessões encostadas (ex.: 20h–21h e 21h–22h) são permitidas.
* **Situação alternativa:** em sessões virtuais, a inscrição é confirmada sem limite de vagas e o link de acesso fica disponível em "Minhas inscrições" no dia da sessão.
* **Erros:** se as vagas acabarem no momento da confirmação, o sistema avisa e oferece a fila de espera (US10).
* **Regra de negócio:** sessões encerradas, canceladas ou já realizadas não aceitam inscrição.

**Prioridade:** Must
**Telas/fluxos:** Painel de eventos → Detalhes da sessão → confirmação de inscrição → Minhas inscrições; estado "Você já está inscrito".

---

## US10 — Entrar na fila de espera

**Como** participante, **quero** entrar na fila de espera de uma sessão lotada **para** ter a chance de participar se alguém desistir.

**Critérios de aceitação**

* **Fluxo principal:** com a sessão lotada e a fila habilitada, o botão muda para "Entrar na fila de espera". Ao clicar, o sistema informa a posição (ex.: "Você é o 3º da fila").
* **Regra de negócio (RN05):** quando uma vaga é liberada, o primeiro da fila é promovido automaticamente para "Confirmada" e a sessão aparece como confirmada em "Minhas inscrições".
* **Situação alternativa:** o participante pode sair da fila a qualquer momento.
* **Situação alternativa:** se a fila não estiver habilitada, o botão aparece como "Vagas esgotadas", desabilitado.

**Prioridade:** Must
**Telas/fluxos:** Detalhes da sessão (estado lotado) → confirmação de entrada na fila; estado "Vagas esgotadas".

---

## US11 — Consultar minhas inscrições

**Como** participante, **quero** ver todas as minhas inscrições e a situação de cada uma **para** me organizar e saber se tenho vaga garantida.

**Critérios de aceitação**

* **Fluxo principal:** a tela lista as inscrições com sessão, data, horário, local e situação: Confirmada, Em fila (com a posição), Cancelada ou Concluída (presença registrada).
* **Situação alternativa:** em inscrições confirmadas de sessões virtuais, o link de acesso aparece no dia da sessão.
* **Situação alternativa:** em sessões concluídas, aparece o atalho para o certificado (US16).
* **Ausência de dados:** sem inscrições, a tela mostra "Você ainda não se inscreveu em nenhum evento" e um atalho para o painel.

**Prioridade:** Must
**Telas/fluxos:** Minhas inscrições; estado de lista vazia.

---

## US12 — Cancelar inscrição

**Como** participante, **quero** cancelar minha inscrição **para** liberar a vaga para outro colega quando não puder ir.

**Critérios de aceitação**

* **Fluxo principal:** em "Minhas inscrições", ao clicar em "Cancelar" e confirmar, a inscrição passa a "Cancelada" e a vaga é liberada.
* **Regra de negócio (RN05):** se houver fila de espera, o primeiro da fila é promovido automaticamente.
* **Situação alternativa:** o participante pode desistir do cancelamento no diálogo de confirmação, sem nenhuma alteração.
* **Regra de negócio:** não é possível cancelar após o início da sessão.

**Prioridade:** Must
**Telas/fluxos:** Minhas inscrições → diálogo de confirmação → inscrição cancelada.

---

## US13 — Acompanhar inscritos de uma sessão

**Como** organizador, **quero** ver os inscritos de uma sessão, separados por situação, **para** acompanhar a adesão e me preparar para o dia.

**Critérios de aceitação**

* **Fluxo principal:** ao escolher a sessão, o sistema mostra os totais de confirmados, em fila e cancelados, e a lista de inscritos com nome, RA e situação.
* **Situação alternativa:** o organizador pode filtrar a lista por situação e buscar um aluno por nome ou RA.
* **Situação alternativa:** o organizador pode exportar a lista de inscritos (nome, RA, situação).
* **Ausência de dados:** sem sessão selecionada, a tela pede "Selecione uma sessão". Sem inscritos, mostra "Nenhuma inscrição até o momento". Busca sem resultado mostra "Nenhum inscrito encontrado".
* **Permissões:** apenas organizadores acessam esta tela.

**Prioridade:** Must
**Telas/fluxos:** Inscrições; estados "Selecione uma sessão", "Nenhuma inscrição" e "Nenhum inscrito encontrado".

---

## US14 — Registrar check-in pela carteirinha (NFC) ou RA

**Como** operador de entrada, **quero** registrar a presença aproximando a carteirinha do aluno do meu celular com NFC (ou digitando o RA) **para** que a entrada seja rápida e sem filas.

**Critérios de aceitação**

* **Fluxo principal:** com a sessão selecionada, o aluno aproxima a carteirinha (chip MIFARE, já vinculada à conta — US23) do celular com NFC do operador. O sistema mostra um cartão verde com foto, nome e RA, registra a presença com o horário e atualiza o contador da sessão.
* **Situação alternativa:** se o celular do operador não tiver NFC, o aluno passa a carteirinha no leitor conectado ao computador da entrada.
* **Situação alternativa:** se a leitura falhar ou a carteirinha não estiver vinculada, o operador digita o RA e clica em "Continuar", com o mesmo resultado.
* **Erros (RN07):** se o aluno não tiver inscrição confirmada nessa sessão, o sistema mostra um cartão vermelho "Inscrição não encontrada para esta sessão" e não registra presença.
* **Erros (RN08):** se a presença já tiver sido registrada, o sistema mostra um cartão amarelo "Presença já registrada às HH:MM" e não conta de novo.
* **Erros:** carteirinha não vinculada mostra "Carteirinha não vinculada — informe o RA"; RA inexistente mostra "Participante não encontrado".
* **Situação alternativa:** quando a ocupação chega a 100% da capacidade da sala, o sistema exibe o aviso "Lotação máxima atingida".
* **Permissões:** apenas organizadores ou voluntários definidos como operadores de entrada registram check-in; o participante não acessa essa tela.

**Prioridade:** Must
**Telas/fluxos:** Check-in (aguardando leitura) → cartão verde (aceito), cartão vermelho (sem inscrição), cartão amarelo (duplicado), aviso de lotação.

---

## US15 — Monitorar presença durante a sessão

**Como** organizador, **quero** acompanhar em tempo real quantas pessoas já entraram **para** tomar decisões durante o evento.

**Critérios de aceitação**

* **Fluxo principal:** ao escolher a sessão, o sistema mostra presentes / capacidade (ex.: 75/100), a porcentagem e a lista dos últimos check-ins com nome e horário, atualizados sem recarregar a página.
* **Situação alternativa:** "Ver lista completa" abre a lista de todos os presentes.
* **Situação alternativa:** quando a lotação chega a 100%, o contador fica vermelho.
* **Ausência de dados:** antes do primeiro check-in, a tela mostra "Nenhum check-in registrado ainda".
* **Permissões:** apenas organizadores acompanham a presença.

**Prioridade:** Should
**Telas/fluxos:** Presença → Lista completa de presentes; estado sem check-ins; estado de lotação máxima.

---

## US16 — Obter certificado

**Como** participante, **quero** baixar o certificado das sessões em que estive presente **para** comprovar minha participação e usar nas atividades complementares.

**Critérios de aceitação**

* **Fluxo principal:** em "Meus certificados", o participante vê as sessões com presença registrada e baixa o certificado em PDF, com nome, sessão, evento, data, carga horária e código de verificação (QR Code).
* **Regra de negócio (RN09):** sessões sem presença registrada não geram certificado.
* **Situação alternativa:** se o certificado ainda não tiver sido liberado pela organização, aparece "Certificado em processamento".
* **Ausência de dados:** sem certificados, a tela mostra "Você ainda não possui certificados".

**Prioridade:** Must
**Telas/fluxos:** Minhas inscrições → Meus certificados → PDF do certificado; estados "Em processamento" e lista vazia.

---

## US17 — Conferir autenticidade de certificado

**Como** organizador, **quero** conferir o código de um certificado **para** confirmar que ele foi realmente emitido pela FCI.

**Critérios de aceitação**

* **Fluxo principal:** ao informar o código (ou ler o QR Code), o sistema mostra participante, sessão, data e carga horária com a indicação "Certificado válido".
* **Erros (RN10):** código inexistente mostra "Certificado não encontrado".
* **Permissões:** a conferência é feita pela organização; não há portal público nesta versão.

**Prioridade:** Should
**Telas/fluxos:** Validar certificado → resultado válido / não encontrado.

---

## US18 — Gerar lista de AC/APO

**Como** organizador, **quero** gerar a lista de presentes de uma sessão ou evento **para** lançar as horas de Atividades Complementares (AC) e de APO sem trabalho manual.

**Critérios de aceitação**

* **Fluxo principal:** ao escolher o evento ou a sessão, o sistema gera a lista com nome, RA, unidade, sessão e carga horária, pronta para exportação.
* **Regra de negócio (RN09):** só entram participantes com presença registrada.
* **Regra de negócio:** os voluntários registrados no evento (US19) também entram na lista, identificados como voluntários.
* **Ausência de dados:** sem presenças registradas, o sistema exibe "Não há presenças registradas para gerar a lista".

**Prioridade:** Must
**Telas/fluxos:** Listas AC/APO → arquivo exportado; estado sem presenças.

---

## US19 — Registrar voluntários

**Como** organizador, **quero** registrar os alunos que trabalharam como voluntários em um evento **para** que eles também recebam horas de atividades complementares.

**Critérios de aceitação**

* **Fluxo principal:** o organizador escolhe o evento, busca o aluno por nome ou RA, informa a carga horária trabalhada e salva. O voluntário aparece na lista do evento.
* **Situação alternativa:** o organizador pode remover um voluntário registrado por engano.
* **Erros:** RA não encontrado mostra "Aluno não encontrado".
* **Ausência de dados:** sem voluntários, a lista mostra "Nenhum voluntário registrado".

**Prioridade:** Should
**Telas/fluxos:** Voluntários; estados "Aluno não encontrado" e lista vazia.

---

## US20 — Enviar evidências do evento

**Como** organizador, **quero** enviar fotos da sessão **para** guardar a comprovação do que aconteceu e usar no relatório de gestão.

**Critérios de aceitação**

* **Fluxo principal:** o organizador escolhe a sessão, seleciona ou arrasta as fotos, vê as miniaturas e clica em "Salvar evidências". As fotos ficam vinculadas à sessão.
* **Situação alternativa:** antes de salvar, o organizador pode remover uma foto pelo ícone da lixeira.
* **Erros:** arquivos que não sejam JPG, JPEG ou PNG são recusados com a mensagem "Formato inválido".
* **Regra de negócio:** evidências só podem ser enviadas para sessões já realizadas.
* **Ausência de dados:** sem fotos enviadas, a área mostra "Nenhuma evidência enviada".

**Prioridade:** Must
**Telas/fluxos:** Evidências; estados "Formato inválido" e sem evidências.

---

## US21 — Gerar relatório de gestão

**Como** diretora da FCI, **quero** ver indicadores de participação por período **para** avaliar o alcance dos eventos e montar o relatório de gestão anual.

**Critérios de aceitação**

* **Fluxo principal:** ao escolher o tipo de relatório e o período (data inicial e final), o sistema mostra total de eventos, inscritos, presentes, taxa de presença e quantos alunos distintos da FCI participaram, com gráfico por mês.
* **Situação alternativa:** "Gerar relatório (PDF)" baixa o relatório com os mesmos dados da tela.
* **Erros:** data final anterior à inicial mostra "Período inválido".
* **Ausência de dados:** sem eventos no período, mostra "Não existem dados para o relatório neste intervalo".
* **Permissões:** acessível para Diretoria e Organizadores.

**Prioridade:** Should (os indicadores serão confirmados com a Diretoria)
**Telas/fluxos:** Relatórios → PDF; estados "Período inválido" e sem dados.

---

## US22 — Receber notificações por e-mail

**Como** participante, **quero** receber e-mails de confirmação, promoção da fila e certificado disponível **para** não precisar entrar no sistema para saber dessas mudanças.

**Critérios de aceitação**

* **Fluxo principal:** nesta versão, nenhum e-mail é enviado; confirmação, promoção da fila e certificados disponíveis aparecem para o participante em "Minhas inscrições".
* **Regra de negócio:** notificações estão fora do escopo da versão atual (seção 2.3 da Visão) e ficam registradas para validação futura.

**Prioridade:** Won't (nesta versão)
**Telas/fluxos:** —

---

## US23 — Vincular minha carteirinha

**Como** participante, **quero** vincular minha carteirinha de estudante à minha conta **para** fazer o check-in só aproximando a carteirinha na entrada das sessões.

**Critérios de aceitação**

* **Fluxo principal:** em "Minha carteirinha", o aluno toca em "Vincular carteirinha" e aproxima a carteirinha do celular com NFC. O sistema lê o identificador do chip, grava na conta e mostra "Carteirinha vinculada".
* **Situação alternativa:** se o celular do aluno não tiver NFC, ele pode vincular a carteirinha no primeiro check-in: o operador lê a carteirinha, informa o RA do aluno e confirma o vínculo.
* **Situação alternativa:** o aluno pode trocar a carteirinha vinculada (perda ou segunda via) repetindo o processo; o vínculo anterior deixa de valer.
* **Erros:** se a carteirinha já estiver vinculada a outra conta, o sistema recusa e mostra "Esta carteirinha já está vinculada a outro usuário".
* **Erros:** se o navegador não permitir a leitura por NFC, o sistema avisa e orienta a usar a alternativa acima.
* **Permissões:** cada aluno vincula apenas a própria carteirinha.

**Prioridade:** Must
**Telas/fluxos:** Minha carteirinha → aguardando aproximação → "Carteirinha vinculada"; estados "já vinculada a outro usuário" e "NFC indisponível".
