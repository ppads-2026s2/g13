# Visão e Escopo do Projeto
**Sistema de Gestão de Eventos e Auditórios - Auditório Inteligente**

## 1. Visão do produto

### 1.1 Contexto e problema
Instituições de ensino, especificamente a Faculdade de Computação e Informática (FCI) do Mackenzie, realizam grandes eventos anuais, como o WTT (abril) e a STI (outubro), que englobam cerca de 3.500 alunos. Além desses, ocorrem atividades contínuas como o AI Talks, palestras internacionais, oficinas, workshops e hackathons. Esses eventos muitas vezes são abertos para alunos de outras unidades (FAU, Engenharia, CCSA).

Atualmente, o processo de organização exige um esforço operacional massivo das equipes (Diretoria e Coordenação de Extensão). Quando essas atividades são tratadas por ferramentas desconectadas ou procedimentos manuais, a organização enfrenta conflitos de agenda no uso do espaço físico (ex: agendamentos sobrepostos em salas específicas como no Prédio 31), dificuldade para controlar lotação, registro de presença pouco confiável, e um grande trabalho braçal para emissão de certificados, cômputo de horas de Atividades Complementares (AC/APO) e elaboração de relatórios de gestão anuais.

O projeto **Auditório Inteligente** propõe uma solução integrada para apoiar o ciclo operacional de eventos acadêmicos, automatizando processos desde o planejamento do evento e reserva do espaço até a inscrição, check-in físico/digital, certificação e relatórios. O melhor produto desenvolvido neste semestre (2026/2) será premiado e efetivamente implantado na FCI a partir de 2027.

### 1.2 Declaração de visão
Para organizadores (Diretoria e Extensão) e participantes de eventos acadêmicos que precisam administrar espaços, vagas e participação de forma coordenada, o sistema **Auditório Inteligente** é uma plataforma que centraliza a criação de eventos, a alocação de auditórios/salas, inscrições, controle de presença automatizado e certificação. Diferentemente de um conjunto de controles manuais ou ferramentas isoladas, a solução mantém essas atividades relacionadas em um fluxo único e consistente, gerando relatórios consolidados e evidências de forma automática.

### 1.3 Objetivos
* Reduzir drasticamente o esforço operacional necessário para organizar os eventos da FCI antes e durante a sua ocorrência.
* Evitar conflitos de uso de auditórios/salas e apoiar a escolha de espaços físicos compatíveis com a quantidade esperada de participantes.
* Controlar automaticamente a quantidade de vagas disponíveis em eventos presenciais e tratar eventos digitais (via Teams/Meet) sem limitação de vagas de espaço físico.
* Dar ao participante uma visão clara (painel/dashboard eletrônico) do calendário de eventos, de suas inscrições e de sua situação.
* Registrar a presença de forma automatizada e ágil no local do evento (utilizando o chip MIFARE do crachá do aluno ou digitação de RA).
* Automatizar a emissão de certificados e gerar listas prontas para o cômputo de pontuação de AC/APO.
* Armazenar evidências físicas dos eventos (ex: upload de fotos da palestra).
* Permitir que organizadores gerem relatórios de gestão para a diretoria, acompanhando métricas de engajamento e certificação.

### 1.4 Stakeholders e Perfis de usuário

**Stakeholders Principais:**
* **Profª Daniela:** Diretora da FCI (necessita de relatórios de gestão e dashboards para acompanhamento anual).
* **Profª Cássia:** Coordenadora de Extensão (responsável pela gestão geral dos eventos).
* **Profª Elisângela:** Assistente/Adjunta da Coordenação de Extensão (responsável pela operação e registros).

**Perfis de Usuário no Sistema:**
* **Administrador / Organizador (Extensão/Diretoria):** Cadastra e administra auditórios/salas; cria e gerencia eventos físicos e digitais; consulta disponibilidade de espaços; acompanha vagas e inscrições; monitora o check-in; faz upload de evidências (fotos); gera relatórios de gestão e listas de AC/APO.
* **Participante (Alunos da FCI, de outras unidades e convidados):** Consulta painel de eventos; realiza e cancela inscrições (por evento ou por atividade sub-evento); acompanha inscrição confirmada ou fila de espera; realiza check-in via crachá/RA; consulta e obtém seus certificados.

### 1.5 Perspectiva do produto
A solução deve ser entendida como um sistema de apoio à gestão do ciclo de eventos. A forma de implementação é deliberadamente aberta: a equipe poderá decidir como estruturar a aplicação e em quais plataformas disponibilizá-la, desde que os fluxos funcionais, automações solicitadas pela Extensão da FCI e as regras de negócio essenciais sejam preservados.

---

## 2. Escopo funcional

### 2.1 Funcionalidades incluídas no escopo

* **F01 - Acesso e perfis de usuário:** Permitir acesso identificado, distinguindo Administrador/Organizador e Participante, restringindo as operações de gestão.
* **F02 - Cadastro e gestão de auditórios ou locais:** Cadastrar locais físicos com nome, capacidade e restrições de agenda, além de locais virtuais (links do Teams) que não possuem as mesmas restrições de espaço físico.
* **F03 - Consulta de disponibilidade de locais:** Consultar locais por data, horário e capacidade requerida, alertando sobre indisponibilidades.
* **F04 - Cadastro e gestão de eventos:** Criar eventos com título, descrição, datas, horários e vagas. Permitir estruturação em evento principal e subeventos (ex: WTT como evento principal e suas diversas palestras como subeventos). Impedir associação conflitante de locais físicos.
* **F05 - Catálogo, painel e consulta de eventos:** Painel digital (dashboard) claro para que o aluno veja a programação (o que vai acontecer durante o mês/ano) e acesse detalhes para inscrição.
* **F06 - Inscrição em eventos:** Inscrição por evento ou por atividade/sub-evento, controle de vagas, prevenção de duplicidade e cancelamento.
* **F07 - Fila de espera:** Ingresso em fila de espera para eventos presenciais lotados, com promoção automática em caso de desistências.
* **F08 - Área do participante:** Consulta de status de inscrições, histórico de participações e download de certificados.
* **F09 - Controle de presença / check-in automatizado:** Mecanismo ágil na porta do evento utilizando preferencialmente a leitura do chip MIFARE do crachá do aluno Mackenzie, ou digitação de RA como contingência. A validação deve ser imediata e impedir registros duplos.
* **F10 - Certificados e Validação:** Geração automática de certificados para participantes presentes, contendo código único de verificação (QR Code/Hash) para conferência de autenticidade pela organização.
* **F11 - Acompanhamento e Relatórios de Gestão:** Dashboards e geração de relatórios administrativos para a Diretoria (Profª Daniela), incluindo totais de inscritos, presenças, engajamento e histórico.
* **F12 - Listas de AC/APO:** Geração e exportação automática da lista de presenças em formato compatível para a pontuação e cômputo de Atividades Complementares (AC) e Atividades Práticas Orientadas (APO).
* **F13 - Armazenamento de Evidências:** Interface para upload e armazenamento de fotos/documentos que sirvam como comprovação (evidência) da realização do evento para registros anuais.

### 2.2 Regras de negócio essenciais

* **RN01:** Um local físico não pode receber dois eventos com horários sobrepostos.
* **RN02:** A capacidade do local deve ser respeitada em eventos presenciais. Eventos puramente digitais podem ignorar o teto de capacidade física.
* **RN03:** O número de inscrições confirmadas não deve ultrapassar a quantidade de vagas.
* **RN04:** Quando não houver vagas, solicitações vão para fila de espera (se habilitada).
* **RN05:** A promoção da fila de espera deve respeitar estritamente a ordem de entrada.
* **RN06:** Um participante não pode possuir mais de uma inscrição ativa na mesma atividade/sub-evento.
* **RN07:** Somente inscrições confirmadas podem resultar em check-in válido na porta do evento.
* **RN08:** Um check-in já registrado no sistema (via chip ou RA) não pode ser contabilizado novamente para a mesma atividade.
* **RN09:** Somente participantes com presença registrada validamente recebem certificado e entram na lista de AC/APO.
* **RN10:** Cada certificado gerado possuirá um identificador único para conferência de veracidade contra falsificações.

### 2.3 Fora do escopo obrigatório
* Notificações automáticas ativas por e-mail, SMS ou push.
* Portal público automatizado de validação por terceiros (a conferência do código é feita internamente pela organização).
* Integrações diretas de via dupla com sistemas acadêmicos corporativos do Mackenzie (TIA/Moodle) - exceto pelas listas exportadas (F12) e leitura local do crachá (F09).
* Venda de ingressos ou transações financeiras.

### 2.4 Fluxos mínimos que a solução deve demonstrar
* **Fluxo A - Planejamento e Visão:** O administrador cadastra o auditório, agenda o evento sem gerar conflito, e o evento aparece no painel eletrônico claro para os alunos.
* **Fluxo B - Inscrição e Lotação:** Aluno se inscreve num sub-evento. Caso lote, o próximo vai para a fila de espera e é promovido automaticamente em caso de cancelamento.
* **Fluxo C - Check-in Automatizado:** No dia da palestra, aluno aproxima o crachá (chip MIFARE) no leitor ou digita o RA, e o sistema registra a presença localmente em segundos.
* **Fluxo D - Encerramento e Evidências:** Organizador faz upload de uma foto da palestra para o sistema e encerra o evento.
* **Fluxo E - Certificação e AC/APO:** Participante acessa seu certificado autenticado e a coordenadora emite a lista gerada de alunos para cômputo de AC/APO.
