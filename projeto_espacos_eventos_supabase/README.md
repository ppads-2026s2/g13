# Gestão de Espaços e Eventos — HTML + CSS + JavaScript + Supabase

Projeto acadêmico para cadastro de espaços físicos e eventos, com CRUD e verificação de conflito de uso dos espaços.

## 1. Tecnologias

- HTML
- CSS
- JavaScript
- Supabase / PostgreSQL

Não utiliza login/autenticação.

## 2. Funcionalidades

### Espaços físicos
- Criar espaço
- Listar espaços
- Editar espaço
- Excluir espaço
- Endereço
- Número do prédio
- Sala
- Capacidade máxima

### Eventos
- Criar evento
- Listar eventos
- Editar evento
- Excluir evento
- Data
- Horário inicial e final
- Espaço utilizado
- Descrição

### Conflito de uso

Antes de salvar um evento, o JavaScript consulta os eventos do mesmo espaço e data.

Existe conflito quando:

    início_novo < fim_existente
    E
    fim_novo > início_existente

Exemplo:

    Evento A: 14:00 - 16:00
    Evento B: 15:00 - 17:00

Resultado: conflito.

Já:

    Evento A: 14:00 - 16:00
    Evento B: 16:00 - 18:00

Resultado: permitido.

## 3. Configuração do Supabase

1. Entre em https://supabase.com/
2. Crie um projeto.
3. Abra o SQL Editor.
4. Abra o arquivo `supabase.sql`.
5. Copie todo o conteúdo.
6. Cole no SQL Editor.
7. Clique em Run.

## 4. Pegar URL e chave

No Supabase:

Project Settings > API

Copie:

- Project URL
- Publishable key / chave anon (dependendo da interface do Supabase)

No `app.js`, altere:

    const SUPABASE_URL = "COLE_AQUI_A_URL_DO_SEU_PROJETO";
    const SUPABASE_ANON_KEY = "COLE_AQUI_A_CHAVE_ANON_DO_SEU_PROJETO";

Não coloque uma `service_role key` no JavaScript do navegador.

## 5. Executar

Você pode usar o VS Code com uma extensão como Live Server.

Abra o `index.html` pelo Live Server.

Exemplo:

    http://127.0.0.1:5500/

## 6. Como demonstrar o conflito

1. Cadastre a Sala 101.
2. Crie um evento:
   - Evento: Workshop Java
   - Data: uma data futura
   - Horário: 14:00 às 16:00
   - Espaço: Sala 101
3. Tente criar outro evento:
   - Evento: Reunião
   - Mesma data
   - Horário: 15:00 às 17:00
   - Mesmo espaço
4. O sistema deverá impedir o cadastro e mostrar a mensagem de conflito.
5. Depois tente:
   - 16:00 às 18:00
6. Esse horário deverá ser aceito.

## 7. Observação sobre segurança

O projeto foi configurado com acesso público porque o requisito não exige autenticação.

Isso é adequado para uma demonstração acadêmica, mas não deve ser considerado uma configuração de produção. Em um sistema real, seria necessário autenticação, autorização e políticas RLS mais restritivas.

## 8. Estrutura

    projeto/
    ├── index.html
    ├── style.css
    ├── app.js
    ├── supabase.sql
    └── README.md
