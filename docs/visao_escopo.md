# Visão e Escopo do Projeto

**Auditório Inteligente — Sistema de Gestão de Eventos e Auditórios**

| Item | Descrição |
| :--- | :--- |
| Projeto | Auditório Inteligente — Grupo G13 |
| Disciplina | Práticas Profissionais em Análise e Desenvolvimento de Sistemas (PPADS) — 2026/2 |
| Demandante | Faculdade de Computação e Informática (FCI) — Universidade Presbiteriana Mackenzie |

---

## 1. Visão do produto

### 1.1 Contexto e problema

Instituições de ensino realizam palestras, seminários, semanas acadêmicas e outros eventos que exigem coordenação de espaços, horários, vagas, inscrições, presença e certificação. Quando essas atividades são tratadas por ferramentas desconectadas ou procedimentos manuais, a organização tende a enfrentar conflitos de agenda, dificuldade para controlar lotação e filas de espera, registro de presença pouco confiável e maior esforço para emissão de certificados.

Na **Faculdade de Computação e Informática (FCI) do Mackenzie**, esse cenário é especialmente crítico:

* **Grandes eventos anuais:** o **WTT** (abril) e a **STI — Semana de Tecnologia e Inovação** (outubro) envolvem cerca de **3.500 alunos**, que é o contingente atual da FCI.
* **Público externo à FCI:** os eventos são abertos e recebem alunos de outras unidades, como a FAU (Arquitetura), a Engenharia e o CCSA.
* **Atividades contínuas ao longo do ano:** além dos dois grandes eventos, acontecem workshops, hackathons, oficinas, cursos, palestras com convidados internacionais e seminários. Exemplos:
  * o **AI Talks**, promovido mensalmente pelo Lato Sensu;
  * eventos do **IAN**, o centro de inteligência artificial da FCI;
  * seminários e palestras promovidos pelos laboratórios de pesquisa.
* **Divulgação dispersa:** hoje os eventos são divulgados pelo canal de WhatsApp e pelo Moodle de atividades complementares. Muitos alunos não ficam sabendo do que acontece. Por exemplo, um evento recente sobre gêmeos digitais urbanos teve 33 participantes em uma sala de 60 lugares.
* **Processos manuais:** grande parte da operação ainda é manual. Isso gera um esforço operacional muito grande para a Coordenação de Extensão: inscrições, presença, certificados, cômputo de atividades complementares e registro de voluntários.
* **Conflitos de espaço:** com cerca de 15 salas disponíveis para agendamento, já ocorreram casos de duas palestras marcadas no mesmo horário e na mesma sala.
* **Filas no registro de presença:** hoje, ao final das palestras, o participante precisa digitar o RA ou passar o cartão magnético em um computador, o que gera fila na saída.
* **Relatório anual de gestão:** a Diretoria precisa elaborar um relatório de gestão da faculdade no fim do ano. Para isso, depende de dados de participação e de evidências (fotos) dos eventos realizados.

O projeto **Auditório Inteligente** propõe uma solução integrada para apoiar o ciclo operacional de eventos acadêmicos. O ciclo vai do planejamento do evento e da reserva do auditório até a inscrição dos participantes, o controle de presença, a disponibilização de certificados, a geração das listas de atividades complementares e o registro das evidências para a gestão.

### 1.2 Declaração de visão

Para **organizadores (Diretoria e Coordenação de Extensão da FCI) e participantes de eventos acadêmicos** que precisam administrar espaços, vagas e participação de forma coordenada, o **Auditório Inteligente** é uma plataforma que centraliza a divulgação e a criação de eventos, a alocação de auditórios e salas, as inscrições, o controle de presença automatizado, a certificação e a geração de listas de atividades complementares.

Diferentemente de um conjunto de controles manuais ou ferramentas isoladas, a solução mantém essas atividades relacionadas em um fluxo único e consistente. Ela também gera dados e evidências para os relatórios de gestão da faculdade.

### 1.3 Objetivos

* Reduzir o esforço operacional necessário para organizar eventos acadêmicos, principalmente o trabalho da Coordenação de Extensão.
* Evitar conflitos de uso de auditórios e salas, e apoiar a escolha de espaços compatíveis com a quantidade esperada de participantes.
* Controlar automaticamente a quantidade de vagas disponíveis e o tratamento de eventos lotados, considerando que eventos digitais não têm a limitação de um espaço físico.
* Proporcionar uma visão clara (painel eletrônico) de tudo o que vai acontecer na FCI, para que o aluno saiba o que acontece, quando e onde, e possa se inscrever.
* Dar ao participante uma visão clara de suas inscrições e de sua situação em cada evento.
* Registrar a presença dos participantes de forma rápida, automatizada e auditável. A forma preferencial é a leitura do chip MIFARE da carteirinha de estudante.
* Automatizar a emissão de certificados, com mecanismo de verificação de autenticidade, para participantes que efetivamente compareceram ao evento.
* Gerar automaticamente as listas para pontuação de Atividades Complementares (AC) e de APO (correspondente das atividades complementares no Stricto Sensu).
* Registrar os voluntários que trabalharam nos eventos, para que também recebam horas de atividades complementares.
* Armazenar evidências dos eventos (fotos) para os registros anuais.
* Permitir que organizadores acompanhem eventos, inscrições, presença e certificação. Os dados devem ajudar a Diretoria a responder perguntas de gestão (ex.: dos 3.500 alunos da FCI, quantos efetivamente participaram dos eventos).

### 1.4 Stakeholders e perfis de usuário

#### Stakeholders

| Stakeholder | Papel | Principais interesses |
| :--- | :--- | :--- |
| **Profª Daniela Cunha** | Diretora da FCI | Relatório de gestão anual, dashboards e indicadores de participação. |
| **Profª Kassya Andrade** | Coordenadora de Extensão | Gestão geral dos eventos e redução do esforço operacional. |
| **Profª Elisângela** | Adjunta da Coordenação de Extensão | Apoio ao acompanhamento dos eventos e registro das atividades complementares. |

#### Perfis de usuário

| Perfil | Responsabilidades e necessidades principais |
| :--- | :--- |
| **Administrador / Organizador** (Diretoria e Coordenação de Extensão) | Cadastra e administra auditórios, salas e locais virtuais. Cria e gerencia eventos físicos e digitais, com suas atividades. Consulta a disponibilidade de espaços. Acompanha vagas e inscrições. Realiza e monitora o check-in. Registra voluntários. Acompanha presenças e certificados. Envia evidências (fotos). Gera relatórios de gestão e listas de AC/APO. |
| **Participante** (alunos da FCI, alunos de outras unidades e convidados) | Consulta o painel de eventos. Realiza e cancela inscrições, por evento ou por atividade. Acompanha a inscrição confirmada ou a posição na fila de espera. Vincula sua carteirinha à conta e a apresenta no check-in (ou informa o RA). Consulta e obtém seus certificados. |

### 1.5 Perspectiva do produto

O Auditório Inteligente é um sistema web de apoio à gestão do ciclo de eventos, acessado pelo navegador no computador ou no celular, sem instalação. Cada usuário entra com e-mail e senha e vê apenas as funções do seu perfil: o participante encontra as atividades e reserva sua vaga; o organizador cadastra campus, salas, eventos e sessões e acompanha as inscrições.

Os dados e as regras de negócio essenciais (conflito de salas, vagas, fila de espera e permissões) ficam no banco de dados, para que valham em qualquer situação e o registro do que aconteceu em cada evento seja preservado. Os detalhes técnicos estão no documento de [Arquitetura](arquitetura.md).

### 1.6 Referências analisadas

Plataformas existentes que serviram de inspiração para a solução:

| Referência | O que inspira |
| :--- | :--- |
| **Google Tech Hub** | Tela principal com a agenda de sessões por data e horário. Reserva e cancelamento simples. Área "Minhas reservas". Link de acesso disponibilizado no dia para sessões digitais. |
| **Sistema de inscrição do Fórum de Aprendizagem (Mackenzie)** | Lista de palestras com data, horário e botão de inscrição. **Ponto a melhorar:** o participante precisa digitar RA, nome e unidade, dados que a instituição já conhece. O ideal é aproveitar os dados do usuário identificado. |
| **Eventim** | Página de detalhes do evento. Indicação do local (ex.: Prédio 31, sala 201), com possibilidade de mapa do campus. Filtros por tipo de evento (no nosso caso: palestras, oficinas, workshops etc.). Sem venda, apenas inscrição. |
| **Oriente** (ferramenta de TCC da FCI) | Já possui agendamento de salas sem conflito de horário para as apresentações de TCC 2. Serviu de inspiração para a regra de conflito, mas o Auditório Inteligente tem o próprio controle: verificação na tela e uma restrição no banco de dados que impede horários sobrepostos. |

---

## 2. Escopo funcional

### 2.1 Funcionalidades incluídas no escopo

#### F01 — Acesso e perfis de usuário

* Permitir que usuários acessem o sistema de forma identificada.
* Distinguir, no mínimo, os perfis Administrador/Organizador e Participante.
* Restringir as operações administrativas aos usuários autorizados.
* Evitar que o participante precise redigitar dados já conhecidos (RA, nome, unidade) a cada inscrição.

#### F02 — Cadastro e gestão de auditórios ou locais

* Permitir ao administrador cadastrar, consultar, alterar e desativar locais utilizados em eventos.
* Registrar, no mínimo, nome/identificação do local, capacidade e informações de localização (campus, prédio e sala).
* Agrupar os locais físicos por campus, permitindo consultar os locais de um campus específico.
* Permitir registrar indisponibilidades ou bloqueios de agenda quando necessário.
* Permitir cadastrar locais virtuais (ex.: Microsoft Teams, Google Meet), que não possuem limite de capacidade física.

#### F03 — Consulta de disponibilidade de locais

* Permitir consultar locais disponíveis para uma data e um intervalo de horário.
* Permitir considerar a capacidade necessária para o público esperado.
* Retornar somente locais compatíveis com o horário e, quando informado, com a capacidade requerida.
* Informar quando não houver local disponível que atenda aos critérios.

#### F04 — Cadastro e gestão de eventos

* Permitir criar, consultar, alterar e encerrar eventos.
* Registrar título, descrição, tipo (palestra, oficina, workshop, hackathon, seminário etc.), modalidade (presencial ou digital), data, horário de início e término, local e quantidade de vagas.
* Permitir organizar um evento principal com subeventos ou atividades vinculadas. Exemplo: o WTT como evento principal e suas diversas palestras como atividades.
* Apresentar um estado do evento, como aberto, lotado, encerrado ou realizado.
* Impedir a associação de eventos ao mesmo local físico em horários conflitantes.

#### F05 — Catálogo, painel e consulta de eventos

* Apresentar aos participantes, em um painel eletrônico, os eventos disponíveis e a programação do mês/ano.
* Exibir informações suficientes para decisão de inscrição, incluindo data, horário, local (ou indicação de evento digital) e situação das vagas.
* Permitir filtrar eventos por tipo e por período.
* Permitir acessar os detalhes do evento e, quando existirem, seus subeventos/atividades.

#### F06 — Inscrição em eventos

* Permitir que um participante se inscreva em um evento aberto ou em uma atividade específica do evento.
* Confirmar imediatamente a inscrição enquanto houver vagas disponíveis.
* Impedir inscrições duplicadas do mesmo participante no mesmo evento/atividade.
* Impedir novas inscrições em eventos encerrados, fechados ou já realizados.
* Permitir cancelamento de inscrição quando aplicável, de forma simples.

#### F07 — Fila de espera

* Quando as vagas estiverem esgotadas, permitir que o participante ingresse em uma fila de espera.
* Preservar a ordem de entrada na fila.
* Promover automaticamente participantes da fila quando novas vagas forem liberadas.
* Atualizar a situação do participante de "em espera" para "confirmado" após a promoção.

#### F08 — Área do participante

* Permitir que o participante consulte suas inscrições ("minhas reservas").
* Exibir o estado de cada participação, por exemplo: confirmado, em fila de espera, cancelado ou concluído.
* Disponibilizar, quando cabível, o recurso necessário para a realização do check-in, o link de acesso de eventos digitais e o acesso aos certificados.

#### F09 — Controle de presença / check-in

* Utilizar, como forma principal de check-in, o **chip MIFARE** da carteirinha de estudante, lido por **aproximação no NFC de um celular** (já testado pela equipe da FCI), preferencialmente na **entrada** do evento, para evitar filas na saída.
* **Vínculo da carteirinha pelo próprio aluno:** na primeira vez, já identificado no sistema, o aluno aproxima a carteirinha do celular e o sistema grava o identificador do chip na conta dele. Assim, não é preciso obter a lista de chips com a universidade.
* Quando o celular do operador não tiver NFC, permitir **passar a carteirinha em um leitor conectado ao computador** da entrada.
* Permitir a **digitação do RA** como contingência (carteirinha esquecida, não vinculada ou com falha de leitura).
* Disponibilizar para cada inscrição confirmada um identificador individual de check-in (QR Code ou mecanismo equivalente), útil para participantes sem carteirinha, como convidados externos.
* Permitir ao administrador validar esse identificador no momento do evento.
* Aceitar o check-in somente para participante inscrito no evento correspondente.
* Impedir que o mesmo identificador seja utilizado mais de uma vez.
* Registrar a presença e o horário em que o check-in foi efetuado.
* Informar claramente se o check-in foi aceito ou rejeitado.

#### F10 — Certificados

* Gerar certificado de participação, em PDF e a partir de um modelo padrão, apenas para quem tiver presença registrada.
* Incluir no certificado informações essenciais, como nome do participante, evento, data e carga horária.
* Associar ao certificado um código único de verificação, preferencialmente com QR Code, para evitar certificados falsos.
* Permitir ao participante acessar ou obter seu certificado.
* Permitir que a organização confira a validade de um certificado a partir de seu código de verificação.

#### F11 — Acompanhamento administrativo e relatórios de gestão

* Permitir ao administrador consultar eventos, inscritos e participantes presentes.
* Apresentar contagens úteis à operação, como vagas, inscritos, pessoas em espera, presenças e certificados emitidos.
* Permitir ajustes administrativos necessários ao andamento do evento, como alteração da quantidade de vagas.
* Disponibilizar dashboards e relatórios de gestão para a Diretoria, com indicadores de participação e alcance do público-alvo (ex.: quantos dos alunos da FCI participaram dos eventos). **O conteúdo detalhado desses relatórios ainda será discutido com os stakeholders** (ver seção 3).

#### F12 — Listas de AC/APO

* Gerar a lista de participantes com presença registrada para o cômputo de Atividades Complementares (AC) e de APO (correspondente no Stricto Sensu).
* Permitir exportar essa lista para uso pela Coordenação de Extensão.

#### F13 — Armazenamento de evidências

* Permitir ao organizador enviar e armazenar fotos do evento (palestra, palestrante, foto do grupo ao final).
* Vincular as evidências ao evento correspondente, para uso no relatório de gestão anual.

#### F14 — Registro de voluntários

* Permitir registrar os voluntários que trabalharam em cada evento.
* Incluir os voluntários na geração de horas de atividades complementares.

### 2.2 Regras de negócio essenciais

| Regra | Descrição |
| :--- | :--- |
| **RN01** | Um local físico não pode receber dois eventos com horários sobrepostos. |
| **RN02** | A capacidade de um local deve ser considerada na escolha do espaço para o evento e respeitada em eventos presenciais. Eventos digitais não estão sujeitos a limite de capacidade física. |
| **RN03** | O número de inscrições confirmadas não deve ultrapassar a quantidade de vagas definida para o evento. |
| **RN04** | Quando não houver vagas, novas solicitações devem ser encaminhadas para a fila de espera, se ela estiver habilitada. |
| **RN05** | A promoção da fila de espera deve respeitar a ordem de entrada. |
| **RN06** | Um participante não pode possuir mais de uma inscrição ativa no mesmo evento ou atividade. |
| **RN07** | Somente inscrições confirmadas podem resultar em check-in válido. |
| **RN08** | Um check-in já registrado (por chip, RA ou identificador) não pode ser contabilizado novamente para a mesma atividade. |
| **RN09** | Somente participantes com presença registrada podem receber certificado e entrar na lista de AC/APO. |
| **RN10** | Cada certificado deve possuir um identificador único que permita sua conferência posterior. |
| **RN11** | Voluntários registrados em um evento também devem constar na geração de horas de atividades complementares. |
| **RN12** | Um participante não pode ter inscrições ativas (confirmadas ou em fila de espera) em atividades diferentes no mesmo dia com horários sobrepostos. |
| **RN13** | Aluno presencial só participa de atividades presenciais e aluno EaD só de atividades EaD (transmitidas pelo MackPlay). A modalidade é escolhida no cadastro e só o organizador pode alterá-la. |
| **RN14** | A presença nas atividades presenciais é registrada pelo monitor/voluntário, digitando o RA do aluno, do início da atividade até 24 horas após o término. O organizador não registra presença. |
| **RN15** | Participantes que compareceram sem inscrição prévia também têm a presença registrada pelo monitor; o sistema os identifica como "sem inscrição" nos relatórios. |
| **RN16** | Alunos EaD confirmam que assistiram à palestra (TV Mackenzie / MackPlay) em um formulário aberto do término da atividade até 7 dias depois. |
| **RN17** | Somente o organizador emite certificados (alunos com presença confirmada, palestrantes e voluntários); depois de emitido, o certificado fica disponível no perfil do participante, com código único verificável publicamente. |

### 2.3 Fora do escopo

Os itens abaixo não fazem parte da versão atual do sistema e podem ser tratados como extensões futuras:

* Notificações automáticas por e-mail, SMS ou push para confirmação de inscrição, promoção da fila ou liberação de certificado.
* Portal público automatizado para validação de certificados por terceiros; basta existir mecanismo de conferência do código pela organização.
* Integrações diretas com os sistemas acadêmicos corporativos do Mackenzie, exceto pelas listas exportadas de AC/APO (F12) e pela leitura do chip da carteirinha (F09).
* Recursos financeiros, venda de ingressos, pagamentos ou cobrança de inscrições.

> Dashboards e relatórios de gestão fazem parte do escopo (F11), por serem uma necessidade da Diretoria. Exportações em múltiplos formatos e análises avançadas são opcionais.

### 2.4 Fluxos mínimos que a solução deve demonstrar

* **Fluxo A — Planejamento de evento:** o administrador cadastra o campus e seus locais (prédio e sala), consulta sua disponibilidade, cria um evento (com suas atividades) com data, horário, capacidade/vagas e associa o local sem gerar conflito de agenda. O evento passa a aparecer no painel para os alunos.
* **Fluxo B — Inscrição com vaga:** um participante consulta o painel, abre o evento e realiza a inscrição em uma atividade. O sistema confirma a vaga e passa a exibir o evento em sua área pessoal.
* **Fluxo C — Evento lotado e fila de espera:** com o evento lotado, um novo participante entra na fila. Quando uma vaga é liberada, o primeiro participante elegível da fila é promovido automaticamente.
* **Fluxo D — Presença:** antes do primeiro evento, o aluno vincula sua carteirinha à conta aproximando-a do celular. No dia do evento, o participante confirmado aproxima a carteirinha do celular com NFC do operador na entrada (ou passa no leitor do computador, ou informa o RA). O sistema registra a presença em segundos, rejeitando reutilizações e participantes sem inscrição.
* **Fluxo E — Certificação e AC/APO:** após o evento, um participante com presença registrada acessa seu certificado, que contém um código único passível de conferência pela organização. A coordenação gera a lista de presentes e voluntários para o cômputo de AC/APO.
* **Fluxo F — Evidências:** o organizador envia fotos do evento, que ficam vinculadas a ele para o relatório de gestão.

---

## 3. Pontos em aberto

Questões que ainda dependem de decisão dos stakeholders:

* **Relatórios de gestão:** os indicadores e o formato dos relatórios ainda precisam ser discutidos com os stakeholders.
* **Mapa do campus:** avaliar a exibição da localização do evento no mapa (ex.: indicação na porta do prédio).
