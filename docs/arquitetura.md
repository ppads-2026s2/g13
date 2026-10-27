# Arquitetura — Auditório Inteligente

Principais decisões de arquitetura do Auditório Inteligente: tecnologias, banco de dados, modelo de dados e a forma como o sistema impede conflitos de uso dos espaços físicos. As funcionalidades estão descritas nas [User Stories](user-stories.md) e nos [Casos de Uso](casos-de-uso.md).

## 1. Visão geral

A aplicação é um sistema web acessado pelo navegador. O front-end (HTML, CSS e JavaScript) se comunica diretamente com o **Supabase**, que fornece o banco **PostgreSQL** e o serviço de **autenticação**, por meio da biblioteca `supabase-js`.

```mermaid
flowchart LR
    U["Participante / Organizador<br/>(navegador)"] --> F["Front-end<br/>HTML · CSS · JavaScript"]
    F -- "login (HTTPS)" --> A["Supabase Auth"]
    F -- "dados (HTTPS + token)" --> S["Supabase<br/>API REST"]
    A --> DB
    S --> DB[("PostgreSQL<br/>tabelas · funções · RLS")]
```

## 2. Tecnologias utilizadas

| Camada | Tecnologia |
| :--- | :--- |
| Interface | HTML5 e CSS3 |
| Lógica da aplicação | JavaScript (ES Modules), sem framework |
| Acesso ao Supabase | Biblioteca `@supabase/supabase-js` v2 |
| Autenticação | Supabase Auth (e-mail e senha) |
| Banco de dados | PostgreSQL (relacional), hospedado no Supabase |
| Hospedagem | Netlify (site estático) |
| Versionamento | Git e GitHub |

## 3. Decisões de arquitetura

| Decisão | Motivo |
| :--- | :--- |
| **Banco de dados relacional (PostgreSQL)** | Os dados têm relações claras (campus → espaços → sessões ← eventos; sessões → inscrições) e regras de integridade que o PostgreSQL garante com chaves estrangeiras, restrições, triggers e funções. |
| **Supabase como plataforma do banco e do login** | Oferece PostgreSQL na nuvem, API gerada automaticamente e autenticação pronta, sem precisar desenvolver e hospedar um servidor próprio. |
| **HTML, CSS e JavaScript sem framework** | Não exige instalação nem etapa de build. O código é dividido em módulos por tela (`js/`), o que facilita o trabalho em paralelo do grupo. |
| **Campus, Espaço, Evento e Sessão separados** | O campus reúne os espaços (prédio e sala); o evento (ex.: Semana da FCI) define o período; cada sessão (ex.: Palestra de Segurança) tem data, horário, espaço e vagas próprios. |
| **Conflito de espaço verificado na tela e no banco** | O JavaScript mostra a ocupação e o conflito antes de salvar; o banco recusa horários sobrepostos em qualquer situação, inclusive em salvamentos simultâneos (seção 5). |
| **Perfis e permissões no banco (Row Level Security)** | Toda conta nova é participante e só o banco define quem é organizador. As permissões valem mesmo que alguém use a API diretamente: participantes só leem o catálogo e as próprias inscrições; organizadores gerenciam tudo. |
| **Inscrições por funções do banco** | `inscrever_sessao` e `cancelar_inscricao` aplicam vagas, duplicidade, conflito de horário do aluno e fila de espera em uma única transação, com a sessão bloqueada, para que tudo continue correto com muitos alunos ao mesmo tempo. |
| **Hospedagem estática no Netlify** | O site não tem servidor próprio: o Netlify publica os arquivos a partir do GitHub, e os dados ficam no Supabase. |

## 4. Modelo de dados

```mermaid
erDiagram
    CAMPUS ||--o{ ESPACOS : "reúne"
    ESPACOS ||--o{ SESSOES : "recebe"
    EVENTOS ||--o{ SESSOES : "possui"
    SESSOES ||--o{ INSCRICOES : "recebe"
    PERFIS ||--o{ INSCRICOES : "realiza"

    CAMPUS {
        bigint id PK
        text nome UK
        text endereco
    }

    ESPACOS {
        bigint id PK
        bigint campus_id FK
        text nome
        text numero_predio
        text sala
        integer capacidade
    }

    EVENTOS {
        bigint id PK
        text nome
        text descricao
        date data_inicio
        date data_fim
    }

    SESSOES {
        bigint id PK
        bigint evento_id FK
        bigint espaco_id FK
        text titulo
        date data
        time horario_inicio
        time horario_fim
        integer vagas_totais
        boolean permite_fila
    }

    PERFIS {
        uuid id PK "usuário do Supabase Auth"
        text nome
        text email
        text ra
        text tipo "participante ou organizador"
    }

    INSCRICOES {
        bigint id PK
        bigint sessao_id FK
        uuid participante_id FK
        text status "confirmada, fila ou cancelada"
        timestamptz criado_em
    }
```

## 5. Gestão de conflitos de uso do espaço físico

**Regra:** duas sessões no mesmo espaço não podem ter horários sobrepostos. Existe conflito quando:

    início_nova < fim_existente  E  fim_nova > início_existente

Exemplo: 14h–16h e 15h–17h no mesmo espaço **conflitam**; 14h–16h e 16h–18h **não conflitam**.

A regra é verificada em duas camadas:

1. **No JavaScript**, antes de salvar: o sistema mostra a ocupação do espaço na data, destaca o conflito e informa qual sessão já ocupa o espaço.
2. **No banco de dados**, com uma restrição que impede horários sobrepostos, mesmo em salvamentos simultâneos:

```sql
alter table public.sessoes
add constraint conflito_horario_sessao
exclude using gist (
  espaco_id with =,
  tsrange((data + horario_inicio)::timestamp,
          (data + horario_fim)::timestamp) with &&
);
```
