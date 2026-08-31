# Documento de Casos de Uso — Sistema Auditório Inteligente

## UC01 — Autenticar Usuário

| Identificador | UC01 |
| :--- | :--- |
| **Nome** | Autenticar Usuário |
| **Atores** | Usuário (Aluno, Professor ou Operador) |
| **Objetivo** | Permitir que o usuário acesse o sistema de acordo com suas permissões. |
| **Pré-condições** | O usuário deve possuir cadastro ativo no sistema. |
| **Pós-condição** | O usuário é autenticado e redirecionado ao painel principal. |
| **Pontos de Inclusão** | N/D |
| **Pontos de Extensão** | N/D |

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
| **Pré-condições** | O Operador deve estar logado e na tela de Check-in do evento ativo. |
| **Pós-condição** | A presença do aluno é confirmada e o contador de ocupação é atualizado. |
| **Pontos de Inclusão** | N/D |
| **Pontos de Extensão** | N/D |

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
| **Pré-condições** | O usuário deve estar logado com perfil de Professor/Organizadora. |
| **Pós-condição** | O evento é salvo na base de dados e disponibilizado para inscrições. |
| **Pontos de Inclusão** | N/D |
| **Pontos de Extensão** | N/D |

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
| | 1. O Sistema permitirá inscrições de excedentes na fila de espera após esgotar as vagas. |

| Fluxo de Exceção: 9a. Campos obrigatórios vazios | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema solicita o preenchimento destacando os campos vazios. |

---

## UC04 — Gerenciar Inscrições

| Identificador | UC04 |
| :--- | :--- |
| **Nome** | Gerenciar Inscrições |
| **Atores** | Organizadora/Professor |
| **Objetivo** | Consultar e acompanhar os inscritos de uma palestra. |
| **Pré-condições** | O evento deve estar previamente cadastrado no sistema. |
| **Pós-condição** | N/D |
| **Pontos de Inclusão** | N/D |
| **Pontos de Extensão** | N/D |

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
| | 1. O Sistema solicita a seleção de um evento na lista suspensa. |

| Fluxo de Exceção: 5a. Nenhum inscrito encontrado | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema informa que nenhum inscrito foi encontrado na busca. |

---

## UC05 — Monitorar Presença

| Identificador | UC05 |
| :--- | :--- |
| **Nome** | Monitorar Presença |
| **Atores** | Organizadora/Professor |
| **Objetivo** | Acompanhar os check-ins realizados durante o evento. |
| **Pré-condições** | O evento deve estar ocorrendo e com participantes realizando check-in. |
| **Pós-condição** | N/D |
| **Pontos de Inclusão** | N/D |
| **Pontos de Extensão** | N/D |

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
| | 1. O Sistema atualiza o contador e a lista automaticamente (tempo real). |

---

## UC06 — Enviar Evidências do Evento

| Identificador | UC06 |
| :--- | :--- |
| **Nome** | Enviar Evidências do Evento |
| **Atores** | Organizadora/Professor |
| **Objetivo** | Armazenar fotos e registros que comprovem a realização do evento. |
| **Pré-condições** | O evento deve ter sido concluído. |
| **Pós-condição** | Os arquivos de imagem são salvos no banco de dados vinculados ao evento. |
| **Pontos de Inclusão** | N/D |
| **Pontos de Extensão** | N/D |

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
| | 1. O Sistema rejeita o arquivo e alerta sobre formatos permitidos. |

| Fluxo Alternativo: 5a. Exclusão de foto incorreta | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. A Organizadora exclui a foto utilizando o ícone da lixeira. | |
| | 2. O Sistema remove a foto da prévia. |

---

## UC07 — Gerar Relatório

| Identificador | UC07 |
| :--- | :--- |
| **Nome** | Gerar Relatório |
| **Atores** | Organizadora/Professor |
| **Objetivo** | Gerar um relatório consolidado sobre os eventos. |
| **Pré-condições** | O sistema deve possuir dados de eventos passados armazenados. |
| **Pós-condição** | Um documento PDF com as métricas consolidadas é gerado. |
| **Pontos de Inclusão** | N/D |
| **Pontos de Extensão** | N/D |

| Fluxo Principal | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. A Organizadora acessa a tela Relatórios. | |
| 2. A Organizadora seleciona o tipo de relatório e o período (data inicial e final). | |
| | 3. O Sistema consulta os dados no período. |
| | 4. O Sistema calcula totais (eventos, inscritos, presenças) e exibe em gráficos. |
| 5. A Organizadora seleciona "GERAR RELATÓRIO (PDF)". | |
| | 6. O Sistema gera o relatório e disponibiliza para download. |

| Fluxo de Exceção: 2a. Datas inválidas | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema solicita o preenchimento ou informa que o período é inválido (ex: final anterior à inicial). |

| Fluxo de Exceção: 3a. Não há eventos no período | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema informa que não existem dados para o relatório no intervalo. |

---

## UC08 — Inscrever-se em Evento

| Identificador | UC08 |
| :--- | :--- |
| **Nome** | Inscrever-se em Evento |
| **Atores** | Aluno (Participante) |
| **Objetivo** | Permitir que o aluno reserve uma vaga ou entre na fila de espera de uma palestra. |
| **Pré-condições** | O aluno deve estar autenticado (UC01) e o evento deve ter vagas abertas ou fila habilitada. |
| **Pós-condição** | O aluno consta na lista de inscritos ou na fila de espera do evento. |
| **Pontos de Inclusão** | UC01 (Autenticar Usuário) |
| **Pontos de Extensão** | N/D |

| Fluxo Principal | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| 1. O Aluno acessa o Painel de Eventos. | |
| | 2. O Sistema exibe a lista de palestras disponíveis. |
| 3. O Aluno seleciona um evento e clica em "INSCREVER-SE". | |
| | 4. O Sistema valida o número de vagas restantes. |
| | 5. O Sistema deduz uma vaga do total. |
| | 6. O Sistema vincula o RA do aluno ao evento com status "Confirmado". |
| | 7. O Sistema exibe a confirmação da inscrição. |

| Fluxo Alternativo: 4a. Vagas esgotadas (Com Fila de Espera) | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema informa que as vagas esgotaram e exibe o botão "ENTRAR NA FILA DE ESPERA". |
| 2. O Aluno clica em "ENTRAR NA FILA DE ESPERA". | |
| | 3. O Sistema vincula o aluno com status "Fila" e informa a sua posição. |

| Fluxo de Exceção: 4b. Vagas esgotadas (Sem Fila de Espera) | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema desabilita o botão de inscrição e exibe "Vagas Esgotadas". |

| Fluxo de Exceção: 3a. Aluno já inscrito | |
| :--- | :--- |
| **Ações do Ator** | **Ações do Sistema** |
| | 1. O Sistema detecta a inscrição prévia e exibe "Você já está inscrito neste evento". |
