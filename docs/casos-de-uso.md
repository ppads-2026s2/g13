# Casos de Uso — Auditório Inteligente

Interações entre os atores (Organizador, Diretora, Participante e Operador de Entrada) e o sistema, descritas por fluxo normal e extensões. Os casos de uso derivam das [User Stories](user-stories.md) e usam os termos do [Modelo de Domínio](modelo-dominio.md).


## UC01 — Autenticar Usuário

**Situação:** implementado.
**Ator principal:** Usuário (Participante ou Organizador)
**Propósito:** permitir o acesso identificado, de acordo com o perfil do usuário.
**Pré-condição:** nenhuma.
**Pós-condição:** o usuário está autenticado e tem acesso apenas às funções do seu perfil.

**Fluxo normal**

1. O usuário informa seu e-mail e sua senha.
2. O sistema valida as credenciais.
3. O sistema identifica o perfil do usuário (participante ou organizador).
4. O sistema libera as funções correspondentes ao perfil: catálogo e minhas inscrições para todos; campus, espaços, eventos, sessões e gestão de inscrições apenas para o organizador.

**Extensões**

* **1a.** O usuário ainda não tem conta:
  1. O usuário informa nome, RA (opcional para convidados), e-mail e senha.
  2. O sistema cria a conta, já com o e-mail confirmado, com o perfil de participante (ou de organizador, se o e-mail estiver na lista de professores autorizados).
  3. O sistema autentica o usuário e segue para o passo 3.
* **1a2a.** E-mail já cadastrado, senha com menos de 6 caracteres, senhas diferentes ou RA inválido:
  1. O sistema informa o problema e retorna ao passo 1a.1.
* **1b.** O usuário esqueceu a senha:
  1. O usuário informa o e-mail e solicita a redefinição.
  2. O sistema envia um link de redefinição para o e-mail.
  3. Ao abrir o link, o usuário informa a nova senha.
* **2a.** Credenciais inválidas:
  1. O sistema informa que o e-mail ou a senha são inválidos e retorna ao passo 1.
* **4a.** Um participante tenta realizar uma operação de organizador:
  1. O sistema recusa a operação.
* **Sair:** o usuário encerra a sessão e o sistema volta à tela de login.

> O perfil de organizador é concedido pela coordenação diretamente no banco de dados; as contas dos professores organizadores já são criadas pelo script do banco.

---

## UC02 — Gerenciar Campus e Espaços

**Situação:** implementado.
**Ator principal:** Organizador
**Propósito:** manter o cadastro dos campus e, dentro de cada campus, das salas e auditórios (prédio e sala) usados nas sessões.
**Pré-condição:** o Organizador está autenticado (UC01).
**Pós-condição:** o campus e seus espaços ficam disponíveis para o agendamento de sessões.

> Caso de uso de cadastro: inclui cadastrar, listar, alterar e excluir campus e espaços. Abaixo, o fluxo de cadastro e, nas extensões, as demais operações.

**Fluxo normal**

1. O Organizador solicita o cadastro de um novo campus e informa nome e endereço.
2. O sistema valida os dados e registra o campus.
3. O Organizador solicita o cadastro de um espaço e escolhe o campus na lista de seleção (o campus recém-cadastrado já vem selecionado).
4. O Organizador informa nome (opcional), número do prédio, sala e capacidade máxima.
5. O sistema valida os dados.
6. O sistema registra o espaço no campus escolhido.
7. O sistema apresenta o espaço na lista de espaços cadastrados, com o campus, e o Organizador pode repetir os passos 3 a 6 para os demais espaços do campus.

**Extensões**

* **2a.** Já existe um campus com o mesmo nome:
  1. O sistema informa a duplicidade e retorna ao passo 1.
* **3a.** Não há campus cadastrados:
  1. O sistema avisa que é preciso cadastrar um campus primeiro e retorna ao passo 1.
* **5a.** Capacidade zero, negativa ou não inteira:
  1. O sistema informa que a capacidade deve ser um número inteiro maior que zero e retorna ao passo 4.
* **5b.** Campus, número do prédio, sala ou capacidade não informados:
  1. O sistema indica os campos obrigatórios pendentes e retorna ao passo 4.
* **5c.** O campus já possui a mesma sala no mesmo prédio:
  1. O sistema informa a duplicidade e retorna ao passo 4.
* **Listar espaços de um campus:**
  1. O Organizador filtra a lista de espaços pelo campus (ou usa o botão "Espaços" na lista de campus).
  2. O sistema apresenta apenas os espaços daquele campus.
* **Alterar ou excluir campus:**
  1. O Organizador escolhe um campus da lista e altera nome ou endereço; o sistema registra as alterações.
  2. Se o Organizador solicitar a exclusão de um campus que possui espaços, o sistema recusa e informa quantos espaços existem; sem espaços, pede confirmação e exclui.
* **Alterar espaço:**
  1. O Organizador escolhe um espaço da lista e altera seus dados.
  2. O sistema valida os dados como nos passos 5, 5a, 5b e 5c.
  3. Se a nova capacidade for menor que as vagas de alguma sessão já agendada no espaço, o sistema recusa a alteração e informa quantas sessões seriam afetadas.
  4. O sistema registra as alterações.
* **Excluir espaço:**
  1. O Organizador escolhe um espaço da lista e solicita a exclusão.
  2. Se o espaço tiver sessões vinculadas, o sistema recusa a exclusão e informa quantas sessões existem.
  3. O sistema pede confirmação; o Organizador confirma e o espaço é excluído.

---

## UC03 — Gerenciar Eventos

**Situação:** implementado.
**Ator principal:** Organizador
**Propósito:** registrar a programação principal (ex.: Semana da FCI, STI, AI Talks) que reunirá as sessões.
**Pré-condição:** o Organizador está autenticado (UC01).
**Pós-condição:** o evento está registrado e pronto para receber sessões.

> Caso de uso de cadastro: inclui cadastrar, listar, alterar e excluir eventos. Abaixo, o fluxo de cadastro e, nas extensões, as demais operações.

**Fluxo normal**

1. O Organizador solicita o cadastro de um novo evento.
2. O Organizador informa título, descrição (opcional), data de início e data de término.
3. O sistema valida os dados.
4. O sistema registra o evento, ainda sem sessões.
5. O sistema apresenta o evento na lista, com período, quantidade de sessões e total de vagas.
6. O Organizador agenda as sessões do evento (inclui **UC04 — Agendar Sessão**).

**Extensões**

* **2a.** Data de início anterior ao dia de hoje:
  1. O sistema não aceita a data e retorna ao passo 2.
* **3a.** Data de término anterior à data de início:
  1. O sistema informa que a data de término deve ser igual ou posterior à de início e retorna ao passo 2.
* **3b.** Título ou período não informados:
  1. O sistema indica os campos obrigatórios pendentes e retorna ao passo 2.
* **6a.** O Organizador prefere agendar as sessões depois:
  1. O caso de uso termina com o evento sem sessões.
* **Alterar evento:**
  1. O Organizador escolhe um evento da lista e altera seus dados.
  2. Se o novo período deixar alguma sessão de fora, o sistema recusa a alteração e informa a sessão afetada.
  3. O sistema registra as alterações.
* **Excluir evento:**
  1. O Organizador escolhe um evento da lista e solicita a exclusão.
  2. O sistema informa quantas sessões o evento possui e que elas também serão excluídas.
  3. O Organizador confirma e o sistema exclui o evento e suas sessões.

---

## UC04 — Agendar Sessão

**Situação:** implementado.
**Ator principal:** Organizador
**Propósito:** marcar uma atividade de um evento (ex.: Palestra de Segurança) em um espaço, sem conflito de horário e respeitando a capacidade.
**Pré-condições:** o Organizador está autenticado (UC01); existem pelo menos um evento (UC03) e um campus com espaço cadastrado (UC02).
**Pós-condição:** a sessão está agendada no espaço, na data e no horário informados.

**Fluxo normal**

1. O Organizador escolhe o evento.
2. O Organizador escolhe o campus na lista de seleção; o sistema lista apenas os espaços (prédio e sala) cadastrados nesse campus, e o Organizador escolhe o espaço. O sistema sugere a capacidade do espaço como quantidade de vagas.
3. O Organizador informa título, descrição (opcional), quantidade de vagas, se haverá fila de espera, data, horário de início e horário de término.
4. O sistema apresenta a ocupação do espaço na data escolhida (inclui **UC05 — Consultar Ocupação do Espaço**).
5. O sistema verifica se as vagas cabem na capacidade do espaço (RN02).
6. O sistema verifica se a data está dentro do período do evento e não é passada.
7. O sistema verifica se o espaço está livre no horário informado (RN01).
8. O sistema registra a sessão.
9. O sistema apresenta a sessão na lista de sessões e atualiza a quantidade de sessões do evento.

**Extensões**

* **2a.** O campus escolhido não tem espaços cadastrados:
  1. O sistema avisa que o campus ainda não possui espaços; o Organizador escolhe outro campus ou cadastra os espaços (UC02) antes de continuar.
* **2b.** O Organizador troca o campus:
  1. O sistema atualiza a lista de espaços para os do novo campus e limpa o espaço escolhido.
* **3a.** Horário de término igual ou anterior ao de início:
  1. O sistema informa que o horário de término deve ser posterior ao de início e retorna ao passo 3.
* **5a.** Vagas acima da capacidade do espaço (RN02):
  1. O sistema informa a capacidade do espaço e retorna ao passo 3.
* **6a.** Data fora do período do evento:
  1. O sistema informa o período do evento e retorna ao passo 3.
* **6b.** Data anterior ao dia de hoje:
  1. O sistema informa que não é possível agendar sessões em datas passadas e retorna ao passo 3.
* **7a.** O espaço já está ocupado no horário (RN01):
  1. O sistema informa qual sessão e qual evento ocupam o espaço e em que horário.
  2. O Organizador escolhe outro espaço ou outro horário e retorna ao passo 2 ou 3.
* **8a.** Outro organizador reservou o mesmo espaço e horário no mesmo instante:
  1. O sistema recusa o registro, informa o conflito e retorna ao passo 3.
* **Alterar sessão:**
  1. O Organizador escolhe uma sessão da lista e altera seus dados.
  2. O sistema repete as verificações dos passos 5 a 7, desconsiderando a própria sessão na verificação de conflito.
  3. Se as novas vagas forem menores que as inscrições confirmadas, o sistema recusa a alteração (RN03).
  4. O sistema registra as alterações. Se as vagas aumentaram, os primeiros da fila de espera são confirmados automaticamente.
* **Excluir sessão:**
  1. O Organizador escolhe uma sessão da lista e solicita a exclusão.
  2. Se a sessão tiver inscrições ativas, o sistema informa quantas serão removidas.
  3. O Organizador confirma e o sistema exclui a sessão e suas inscrições, liberando o horário do espaço.
* **Filtrar sessões:** o Organizador pode listar apenas as sessões de um evento.

> **Previsto para as próximas entregas:** modalidade (presencial/digital) com espaços virtuais, carga horária e cancelamento da sessão com aviso aos inscritos.

---

## UC05 — Consultar Ocupação do Espaço

**Situação:** implementado.
**Ator principal:** Organizador
**Propósito:** ver os horários já ocupados de um espaço em uma data, para escolher um horário livre.
**Pré-condições:** o Organizador está autenticado (UC01); existe pelo menos um espaço cadastrado.
**Pós-condição:** nenhuma alteração; o Organizador conhece a ocupação do espaço na data.

**Fluxo normal**

1. O Organizador escolhe o espaço e a data.
2. O sistema apresenta as sessões já agendadas no espaço nessa data, em ordem de horário, com título e evento.
3. O Organizador informa o horário de início e de término desejados.
4. O sistema indica se o horário informado está livre.

**Extensões**

* **2a.** Não há sessões no espaço nessa data:
  1. O sistema informa que o espaço está livre na data.
* **4a.** O horário informado coincide com uma sessão já agendada:
  1. O sistema destaca a sessão em conflito e avisa que o horário não está disponível.
* **4b.** O Organizador está alterando uma sessão existente:
  1. O sistema identifica a própria sessão na lista e não a considera como conflito.

> **Previsto para as próximas entregas:** busca de espaços livres por data, horário e público esperado (F03 da Visão).

---

## UC06 — Consultar Programação

**Situação:** implementado.
**Ator principal:** Participante
**Propósito:** encontrar as sessões que vão acontecer na FCI e escolher de quais participar.
**Pré-condição:** o Participante está autenticado (UC01).
**Pós-condição:** nenhuma alteração.

**Fluxo normal**

1. O Participante solicita o catálogo.
2. O sistema apresenta as sessões futuras em ordem cronológica, com evento, título, descrição, data, horário, local, ocupação das vagas e a situação da inscrição do próprio Participante.
3. O Participante filtra por texto (título, evento ou local), por evento, por período (de/até) ou apenas sessões com vagas.
4. O sistema apresenta as sessões que atendem aos filtros e a quantidade encontrada.
5. O Participante escolhe uma sessão para se inscrever (inclui **UC07 — Inscrever-se em Sessão**).

**Extensões**

* **2a.** Não há sessões futuras:
  1. O sistema informa que não há sessões programadas.
* **4a.** Nenhuma sessão atende aos filtros:
  1. O sistema informa que nenhuma sessão foi encontrada e retorna ao passo 3.
* **4b.** O Participante limpa os filtros:
  1. O sistema volta a apresentar todas as sessões futuras.

---

## UC07 — Inscrever-se em Sessão

**Situação:** implementado.
**Ator principal:** Participante
**Propósito:** reservar uma vaga em uma sessão.
**Pré-condições:** o Participante está autenticado (UC01); a sessão ainda não começou.
**Pós-condição:** o Participante tem uma inscrição confirmada ou está na fila de espera.

**Fluxo normal**

1. O Participante solicita a inscrição em uma sessão.
2. O sistema verifica se a sessão ainda não começou.
3. O sistema verifica se o Participante já possui inscrição ativa nessa sessão (RN06).
4. O sistema verifica se o Participante não tem inscrição ativa em outra sessão no mesmo dia com horário sobreposto (RN12).
5. O sistema verifica se há vagas disponíveis (RN03).
6. O sistema registra a inscrição como confirmada, com os dados do cadastro do Participante.
7. O sistema confirma a inscrição e atualiza as vagas disponíveis.

**Extensões**

* **2a.** A sessão já começou:
  1. O sistema informa que as inscrições estão encerradas e o caso de uso termina.
* **3a.** O Participante já está inscrito ou na fila:
  1. O sistema não oferece nova inscrição e informa que a inscrição já existe.
* **4a.** O Participante já tem inscrição ativa em outra sessão com horário sobreposto no mesmo dia (RN12):
  1. O sistema informa em qual sessão ele já está inscrito e em que horário, e o caso de uso termina.
  2. Para se inscrever, o Participante precisa antes cancelar a outra inscrição (UC08).
* **5a.** Vagas esgotadas e fila de espera habilitada (RN04):
  1. O sistema registra a inscrição na fila de espera.
  2. O sistema informa a posição do Participante na fila.
* **5b.** Vagas esgotadas e fila de espera não habilitada:
  1. O sistema informa que as vagas estão esgotadas e o caso de uso termina.
* **5c.** Vários participantes disputam a última vaga ao mesmo tempo:
  1. O sistema processa uma inscrição por vez; apenas um recebe a vaga e os demais seguem a extensão 5a ou 5b.

---

## UC08 — Cancelar Inscrição

**Situação:** implementado.
**Ator principal:** Participante
**Propósito:** liberar a vaga quando o Participante não puder comparecer.
**Pré-condições:** o Participante está autenticado; possui inscrição confirmada ou em fila.
**Pós-condição:** a inscrição está cancelada e, se havia fila, o próximo foi promovido.

**Fluxo normal**

1. O Participante consulta suas inscrições.
2. O sistema apresenta o resumo (confirmadas, na fila, canceladas), as próximas sessões com a situação de cada inscrição e o histórico.
3. O Participante solicita o cancelamento de uma inscrição.
4. O sistema pede a confirmação do cancelamento.
5. O Participante confirma.
6. O sistema registra a inscrição como cancelada e libera a vaga.
7. O sistema confirma automaticamente o primeiro participante da fila de espera (RN05).

**Extensões**

* **2a.** O Participante não possui inscrições em sessões futuras:
  1. O sistema informa que não há inscrições e oferece acesso ao catálogo.
* **3a.** A sessão já começou:
  1. O sistema não permite o cancelamento.
* **5a.** O Participante desiste do cancelamento:
  1. O caso de uso termina sem alterações.
* **6a.** A inscrição cancelada estava na fila de espera:
  1. O sistema retira o Participante da fila e o caso de uso termina, sem o passo 7.
* **7a.** Não há ninguém na fila de espera:
  1. A vaga fica disponível para novas inscrições.

> O cancelamento também pode ser feito diretamente pelo catálogo, na sessão em que o Participante está inscrito.

---

## UC09 — Acompanhar Inscrições

**Situação:** implementado.
**Ator principal:** Organizador
**Propósito:** acompanhar e gerenciar as inscrições de cada evento e sessão.
**Pré-condição:** o Organizador está autenticado; existe ao menos um evento com sessões.
**Pós-condição:** nenhuma alteração, ou inscrição cancelada pela organização, ou lista exportada.

**Fluxo normal**

1. O Organizador escolhe um evento.
2. O sistema apresenta os totais do evento (sessões, vagas, confirmadas, fila, canceladas, vagas disponíveis) e a ocupação de cada sessão.
3. O Organizador escolhe uma sessão.
4. O sistema apresenta os totais da sessão e a lista de inscritos com nome, e-mail, RA, situação (com a posição na fila) e data da inscrição.
5. O Organizador filtra por situação ou busca por nome, RA ou e-mail.
6. O sistema apresenta os inscritos encontrados.
7. O Organizador exporta a lista em CSV.

**Extensões**

* **1a.** O evento não possui sessões:
  1. O sistema informa que o evento ainda não possui sessões.
* **3a.** O Organizador mantém "Todas as sessões do evento":
  1. O sistema apresenta os inscritos de todas as sessões, indicando a sessão de cada um.
* **4a.** A sessão não tem inscrições:
  1. O sistema informa que não há inscrições até o momento.
* **6a.** Nenhum inscrito encontrado:
  1. O sistema informa que não há resultados e retorna ao passo 5.
* **Cancelar inscrição pela organização:**
  1. O Organizador solicita o cancelamento de uma inscrição e confirma.
  2. O sistema cancela a inscrição (mesmo após o início da sessão) e, se ela estava confirmada, confirma automaticamente o primeiro da fila.
* **Aumentar as vagas da sessão (UC04):** o sistema confirma automaticamente os primeiros da fila até preencher as novas vagas.

---

## UC10 — Registrar Check-in

**Situação:** implementado (Sprint 4): o monitor/voluntário registra a presença pelo RA; alunos EaD confirmam pelo formulário. Leitura NFC da carteirinha planejada.
**Ator principal:** Operador de Entrada
**Propósito:** registrar a presença do participante na entrada da sessão, de forma rápida.
**Pré-condições:** o Operador está autenticado; a sessão está em andamento ou prestes a começar; o Participante vinculou sua carteirinha (UC18) — caso contrário, usa-se o RA.
**Pós-condição:** a presença está registrada com data e hora, e o contador da sessão foi atualizado.

**Fluxo normal**

1. O Operador escolhe a sessão.
2. O Participante aproxima sua carteirinha do celular com NFC do Operador.
3. O sistema identifica o Participante pelo identificador do chip vinculado à conta.
4. O sistema verifica se o Participante tem inscrição confirmada na sessão.
5. O sistema verifica se a presença ainda não foi registrada.
6. O sistema registra a presença com data, hora e forma de registro.
7. O sistema apresenta nome, foto e RA do Participante e atualiza o total de presentes.

**Extensões**

* **2a.** O celular do Operador não tem NFC:
  1. O Participante passa a carteirinha no leitor conectado ao computador da entrada.
  2. Retorna ao passo 3.
* **2b.** A leitura da carteirinha falha ou o Participante está sem ela:
  1. O Operador informa o RA do Participante.
  2. Retorna ao passo 4.
* **2c.** O Participante é convidado externo, sem carteirinha:
  1. O Participante apresenta seu identificador individual de check-in.
  2. Retorna ao passo 4.
* **3a.** A carteirinha não está vinculada a nenhuma conta:
  1. O sistema informa que a carteirinha não está vinculada.
  2. O Operador informa o RA do Participante e, se o Participante quiser, o sistema vincula a carteirinha à conta dele (inclui **UC18 — Vincular Carteirinha**).
  3. Retorna ao passo 4.
* **3b.** RA inexistente:
  1. O sistema informa que o participante não foi encontrado.
* **4a.** O Participante não tem inscrição confirmada nessa sessão (RN07):
  1. O sistema informa que a entrada não pode ser validada e não registra presença.
* **5a.** A presença já foi registrada (RN08):
  1. O sistema informa o horário do registro anterior e não conta novamente.
* **7a.** O total de presentes atingiu a capacidade do local:
  1. O sistema avisa que a lotação máxima foi atingida.

---

## UC11 — Monitorar Presença

**Situação:** implementado (Sprint 4).
**Ator principal:** Organizador
**Propósito:** acompanhar em tempo real a ocupação da sessão.
**Pré-condição:** o Organizador está autenticado; a sessão está em andamento.
**Pós-condição:** nenhuma alteração.

**Fluxo normal**

1. O Organizador escolhe a sessão.
2. O sistema apresenta o total de presentes, a capacidade e a taxa de presença.
3. O sistema apresenta os últimos check-ins com nome e horário.
4. O sistema atualiza as informações a cada novo check-in.
5. O Organizador solicita a lista completa de presentes.
6. O sistema apresenta todos os presentes da sessão.

**Extensões**

* **2a.** Ainda não houve check-in:
  1. O sistema informa que não há presenças registradas.
* **4a.** A ocupação atinge a capacidade do local:
  1. O sistema destaca que a lotação máxima foi atingida.

---

## UC12 — Obter Certificado

**Situação:** implementado (Sprint 4).
**Ator principal:** Participante
**Propósito:** obter o comprovante de participação em uma sessão.
**Pré-condições:** o Participante está autenticado; a sessão já foi realizada.
**Pós-condição:** o Participante possui o certificado com código de verificação.

**Fluxo normal**

1. O Participante consulta seus certificados.
2. O sistema apresenta as sessões em que o Participante teve presença registrada.
3. O Participante escolhe uma sessão.
4. O sistema gera o certificado com nome do Participante, sessão, evento, data, carga horária e código de verificação único (RN10).
5. O sistema disponibiliza o certificado ao Participante.

**Extensões**

* **2a.** O Participante não tem presenças registradas (RN09):
  1. O sistema informa que não há certificados disponíveis.
* **4a.** O certificado já foi gerado antes:
  1. O sistema disponibiliza o mesmo certificado, com o mesmo código.
* **4b.** A organização ainda não liberou os certificados da sessão:
  1. O sistema informa que o certificado está em processamento.

---

## UC13 — Validar Certificado

**Situação:** implementado (Sprint 4).
**Ator principal:** Organizador
**Propósito:** confirmar se um certificado foi realmente emitido pela FCI.
**Pré-condição:** o Organizador está autenticado.
**Pós-condição:** nenhuma alteração.

**Fluxo normal**

1. O Organizador informa o código de verificação do certificado.
2. O sistema localiza o certificado pelo código.
3. O sistema apresenta participante, sessão, data e carga horária, indicando que o certificado é válido.

**Extensões**

* **2a.** Código não encontrado:
  1. O sistema informa que o certificado não foi encontrado.

---

## UC14 — Registrar Voluntários

**Situação:** implementado (Sprint 4).
**Ator principal:** Organizador
**Propósito:** registrar os alunos que trabalharam como voluntários em um evento, para que recebam horas de atividades complementares.
**Pré-condição:** o Organizador está autenticado; o evento existe.
**Pós-condição:** o voluntariado está registrado no evento.

**Fluxo normal**

1. O Organizador escolhe o evento.
2. O Organizador informa o RA ou o nome do aluno.
3. O sistema localiza o aluno.
4. O Organizador informa a função exercida e a carga horária.
5. O sistema registra o voluntariado no evento.

**Extensões**

* **3a.** Aluno não encontrado:
  1. O sistema informa que o aluno não foi encontrado e retorna ao passo 2.
* **5a.** O aluno já está registrado como voluntário no evento:
  1. O sistema informa que o registro já existe e permite alterar a função e a carga horária.
* **Remover voluntário:** o Organizador escolhe um voluntário registrado por engano e o remove.

---

## UC15 — Gerar Lista de AC/APO

**Situação:** parcial (Sprint 4): presentes e certificados exportáveis em CSV no relatório.
**Ator principal:** Organizador
**Propósito:** obter a lista de presenças e voluntários para lançar as horas de Atividades Complementares (AC) ou APO.
**Pré-condição:** o Organizador está autenticado; o evento tem sessões realizadas.
**Pós-condição:** a lista está gerada e disponível para exportação.

**Fluxo normal**

1. O Organizador escolhe o evento e o tipo de lista (AC ou APO).
2. O sistema reúne os participantes com presença registrada nas sessões do evento (RN09).
3. O sistema reúne os voluntários registrados no evento (RN11).
4. O sistema calcula a carga horária de cada participante.
5. O sistema gera a lista com nome, RA, unidade, sessões e carga horária.
6. O Organizador exporta a lista.

**Extensões**

* **1a.** O Organizador escolhe uma sessão específica em vez do evento inteiro:
  1. O sistema considera apenas aquela sessão nos passos 2 a 5.
* **2a.** Não há presenças nem voluntários registrados:
  1. O sistema informa que não há dados para gerar a lista e o caso de uso termina.

---

## UC16 — Registrar Evidências

**Situação:** implementado (Sprint 4): fotos publicadas em Materiais.
**Ator principal:** Organizador
**Propósito:** guardar fotos que comprovem a realização de uma sessão, para o relatório de gestão.
**Pré-condições:** o Organizador está autenticado; a sessão já foi realizada.
**Pós-condição:** as evidências estão vinculadas à sessão.

**Fluxo normal**

1. O Organizador escolhe a sessão.
2. O Organizador seleciona as fotos.
3. O sistema verifica o formato dos arquivos.
4. O sistema apresenta uma prévia das fotos.
5. O Organizador confirma o envio.
6. O sistema registra as evidências vinculadas à sessão.

**Extensões**

* **1a.** A sessão ainda não foi realizada:
  1. O sistema informa que só é possível enviar evidências após a realização da sessão.
* **3a.** Arquivo em formato não aceito (aceitos: JPG, JPEG, PNG):
  1. O sistema rejeita o arquivo, informa os formatos aceitos e mantém os demais.
* **4a.** O Organizador remove uma foto da prévia:
  1. O sistema retira a foto do envio e retorna ao passo 4.
* **5a.** O Organizador desiste do envio:
  1. O caso de uso termina sem registrar evidências.

---

## UC17 — Gerar Relatório de Gestão

**Situação:** implementado (Sprint 4).
**Ator principal:** Diretora
**Propósito:** acompanhar o alcance dos eventos e apoiar o relatório de gestão anual da FCI.
**Pré-condição:** a Diretora está autenticada; existem eventos realizados.
**Pós-condição:** o relatório está gerado.

**Fluxo normal**

1. A Diretora escolhe o tipo de relatório e o período.
2. O sistema reúne as sessões realizadas no período.
3. O sistema calcula total de eventos, inscritos, presentes, taxa de presença e alunos distintos da FCI que participaram.
4. O sistema apresenta os indicadores, inclusive a evolução mês a mês.
5. A Diretora solicita o relatório consolidado.
6. O sistema gera o relatório com os indicadores e as evidências do período.

**Extensões**

* **1a.** Período inválido (data final anterior à inicial):
  1. O sistema informa que o período é inválido e retorna ao passo 1.
* **2a.** Não há sessões realizadas no período:
  1. O sistema informa que não há dados para o relatório e o caso de uso termina.

> **Ponto em aberto:** os indicadores do relatório de gestão ainda serão confirmados com a Diretoria (seção 3 da Visão).

---

## UC18 — Vincular Carteirinha

**Situação:** planejado.
**Ator principal:** Participante
**Propósito:** associar o chip MIFARE da carteirinha de estudante à conta do aluno, para que o check-in seja feito só por aproximação.
**Pré-condição:** o Participante está autenticado (UC01).
**Pós-condição:** o identificador do chip está gravado na conta do Participante.

**Fluxo normal**

1. O Participante solicita o vínculo da carteirinha.
2. O sistema aguarda a leitura por NFC.
3. O Participante aproxima a carteirinha do celular.
4. O sistema lê o identificador do chip.
5. O sistema verifica se o chip não está vinculado a outra conta.
6. O sistema grava o identificador na conta do Participante e confirma o vínculo.

**Extensões**

* **2a.** O celular ou o navegador não permite leitura por NFC:
  1. O sistema informa que o vínculo pode ser feito no primeiro check-in, com o Operador de Entrada (UC10, extensão 3a).
* **4a.** A leitura falha:
  1. O sistema pede para aproximar a carteirinha novamente e retorna ao passo 3.
* **5a.** O chip já está vinculado a outra conta:
  1. O sistema recusa o vínculo e orienta o Participante a procurar a Coordenação de Extensão.
* **6a.** O Participante já tinha outra carteirinha vinculada (perda ou segunda via):
  1. O sistema substitui o vínculo anterior pelo novo.
