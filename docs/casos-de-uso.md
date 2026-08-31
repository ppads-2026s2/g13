# Documento de Casos de Uso — Sistema Auditório Inteligente

## UC01 — Autenticar Usuário

| Identificador | UC01 |
| :--- | :--- |
| **Nome** | Autenticar Usuário |
| **Atores** | Usuário (Aluno ou Professor) |
| **Objetivo** | Permitir que o usuário acesse o sistema de acordo com suas permissões. |

| Fluxo Principal | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. O Usuário acessa a tela de Login. | |
| 2. O Usuário informa seu RA/E-mail. | |
| 3. O Usuário informa sua senha. | |
| 4. O Usuário seleciona "ENTRAR". | |
| | 5. O Sistema valida as credenciais. |
| | 6. O Sistema identifica o perfil do usuário. |
| | 7. O Sistema direciona o usuário para o painel principal. |

| Fluxo de Exceção: 2a e 3a. Campos vazios | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema solicita o preenchimento do RA/E-mail ou senha. |

| Fluxo de Exceção: 5a. Credenciais inválidas | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema exibe "Credenciais inválidas". |

| Fluxo Alternativo: 5b. Esqueci minha senha | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. O Usuário seleciona "ESQUECI MINHA SENHA". | |
| | 2. O Sistema inicia o processo de recuperação de senha. |

---

## UC02 — Realizar Check-in

| Identificador | UC02 |
| :--- | :--- |
| **Nome** | Realizar Check-in |
| **Atores** | Participante ou Operador de Entrada |
| **Objetivo** | Registrar a presença de um participante no evento. |

| Fluxo Principal | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. O Operador acessa a tela de Check-in. | |
| 2. O Participante aproxima o crachá do leitor. | |
| | 3. O Sistema identifica o RA do participante. |
| | 4. O Sistema verifica a inscrição do participante no evento. |
| | 5. O Sistema exibe foto, nome e RA do participante. |
| | 6. O Sistema registra a presença. |
| | 7. O Sistema atualiza o contador de presença. |

| Fluxo Alternativo: 2a. Leitura do crachá falha | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. O Operador informa manualmente o RA. | |
| | 2. Retorna ao passo 4 do Fluxo Principal. |

| Fluxo de Exceção: 4a. Sem inscrição ativa | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema informa que a entrada não pode ser validada. |

| Fluxo de Exceção: 4b. Presença já registrada | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema informa que a presença já foi registrada. |

---

## UC03 — Criar Evento/Palestra

| Identificador | UC03 |
| :--- | :--- |
| **Nome** | Criar Evento/Palestra |
| **Atores** | Organizadora/Professor |
| **Objetivo** | Cadastrar um novo evento no sistema. |

| Fluxo Principal | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. O Professor acessa a tela Criar Evento. | |
| 2. O Professor informa o título do evento. | |
| 3. O Professor informa o evento principal (se aplicável). | |
| 4. O Professor informa a data e horário. | |
| 5. O Professor seleciona o tipo do evento. | |
| 6. O Professor informa a capacidade e vagas. | |
| 7. O Professor define se haverá fila de espera. | |
| 8. O Professor seleciona "SALVAR EVENTO". | |
| | 9. O Sistema valida os dados. |
| | 10. O Sistema cadastra o evento. |
| | 11. O Sistema disponibiliza o evento para inscrição. |

| Fluxo Alternativo: 7a. Fila de espera habilitada | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema permitirá inscrições após o preenchimento das vagas. |

| Fluxo de Exceção: 9a. Campos obrigatórios vazios | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema solicita o preenchimento. |

---

## UC04 — Gerenciar Inscrições

| Identificador | UC04 |
| :--- | :--- |
| **Nome** | Gerenciar Inscrições |
| **Atores** | Organizadora/Professor |
| **Objetivo** | Consultar e acompanhar os inscritos de uma palestra. |

| Fluxo Principal | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. A Organizadora acessa a tela Inscrições. | |
| 2. A Organizadora seleciona uma palestra. | |
| | 3. O Sistema apresenta a quantidade de confirmados, fila de espera e cancelados. |
| | 4. O Sistema apresenta a lista de alunos. |
| 5. A Organizadora pode pesquisar um aluno. | |
| 6. A Organizadora seleciona "EXPORTAR LISTA". | |
| | 7. O Sistema gera o arquivo com os inscritos. |
| | 8. O Sistema realiza o download do arquivo. |

| Fluxo de Exceção: 2a. Nenhuma palestra selecionada | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema solicita a seleção de um evento. |

| Fluxo de Exceção: 5a. Nenhum inscrito encontrado | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema informa que nenhum inscrito foi encontrado. |

---

## UC05 — Monitorar Presença

| Identificador | UC05 |
| :--- | :--- |
| **Nome** | Monitorar Presença |
| **Atores** | Organizadora/Professor |
| **Objetivo** | Acompanhar os check-ins realizados durante o evento. |

| Fluxo Principal | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. A Organizadora acessa a tela Presença. | |
| | 2. O Sistema apresenta a quantidade de presentes e capacidade total. |
| | 3. O Sistema calcula e exibe a taxa de presença. |
| | 4. O Sistema apresenta os últimos check-ins. |
| 5. A Organizadora seleciona "VER LISTA COMPLETA".| |
| | 6. O Sistema direciona para a lista completa. |

| Fluxo Alternativo: 4a. Novo check-in realizado | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema atualiza o contador e a lista em tempo real. |

---

## UC06 — Enviar Evidências do Evento

| Identificador | UC06 |
| :--- | :--- |
| **Nome** | Enviar Evidências do Evento |
| **Atores** | Organizadora/Professor |
| **Objetivo** | Armazenar fotos e registros que comprovem a realização do evento. |

| Fluxo Principal | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. A Organizadora acessa a tela Evidências. | |
| 2. A Organizadora seleciona uma palestra. | |
| 3. A Organizadora seleciona ou arrasta as fotos. | |
| | 4. O Sistema apresenta uma prévia das fotos. |
| 5. A Organizadora verifica as fotos e seleciona "SALVAR EVIDÊNCIAS". | |
| | 6. O Sistema armazena as fotos associadas ao evento. |

| Fluxo de Exceção: 3a. Arquivo não é uma imagem válida | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema rejeita o arquivo. |

| Fluxo Alternativo: 5a. Exclusão de foto incorreta | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. A Organizadora exclui a foto utilizando o ícone da lixeira. | |
| | 2. O Sistema remove a foto da prévia. |

| Fluxo de Exceção: 5b. Nenhuma foto adicionada | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema solicita que pelo menos uma evidência seja selecionada. |

---

## UC07 — Gerar Relatório

| Identificador | UC07 |
| :--- | :--- |
| **Nome** | Gerar Relatório |
| **Atores** | Organizadora/Professor |
| **Objetivo** | Gerar um relatório consolidado sobre os eventos. |

| Fluxo Principal | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. A Organizadora acessa a tela Relatórios. | |
| 2. A Organizadora seleciona o tipo de relatório e o período (data inicial e final). | |
| | 3. O Sistema consulta os dados no período. |
| | 4. O Sistema calcula totais (eventos, inscritos, presenças) e exibe em gráficos. |
| 5. A Organizadora seleciona "GERAR RELATÓRIO (PDF)". | |
| | 6. O Sistema gera o relatório e disponibiliza para download. |

| Fluxo de Exceção: 2a. Data inicial não informada | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema solicita o preenchimento. |

| Fluxo de Exceção: 2b. Data final anterior à data inicial | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema informa que o período é inválido. |

| Fluxo de Exceção: 3a. Não há eventos no período | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema informa que não existem dados para o relatório. |
