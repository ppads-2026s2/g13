# Modelo de Domínio — Auditório Inteligente

Conceitos do mundo real envolvidos na gestão dos eventos acadêmicos da FCI, com seus atributos e associações. O modelo cobre todo o escopo do [documento de Visão](visao_escopo.md), e as regras de negócio estão na seção 2.2 desse documento.

## 1. Diagrama

```mermaid
classDiagram
    direction LR

    class Usuario {
        nome
        email
    }

    class Organizador {
        cargo
    }

    class Participante {
        ra
        tipoParticipante
    }

    class Unidade {
        nome
        sigla
    }

    class Carteirinha {
        identificadorChip
        dataVinculo
    }

    class Campus {
        nome
        endereco
    }

    class Local {
        nome
        situacao
    }

    class LocalFisico {
        predio
        sala
        capacidadeMaxima
    }

    class LocalVirtual {
        plataforma
        linkAcesso
    }

    class Evento {
        nome
        descricao
        tipo
        dataInicio
        dataFim
    }

    class Sessao {
        titulo
        descricao
        data
        horarioInicio
        horarioFim
        modalidade
        vagas
        permiteFilaEspera
        cargaHoraria
        situacao
    }

    class Inscricao {
        dataHora
        situacao
        posicaoFila
    }

    class Presenca {
        dataHora
        formaRegistro
    }

    class Certificado {
        codigoVerificacao
        dataEmissao
        cargaHoraria
    }

    class Voluntariado {
        funcao
        cargaHoraria
    }

    class Evidencia {
        descricao
        dataEnvio
    }

    class ListaAtividadesComplementares {
        tipo
        dataGeracao
    }

    class RelatorioGestao {
        periodoInicio
        periodoFim
        dataGeracao
    }

    Usuario <|-- Organizador
    Usuario <|-- Participante

    Participante "0..*" --> "1" Unidade : pertence a
    Participante "1" --> "0..1" Carteirinha : vincula

    Campus "1" *-- "0..*" LocalFisico : reúne
    Local <|-- LocalFisico
    Local <|-- LocalVirtual

    Organizador "1" --> "0..*" Evento : organiza
    Evento "1" *-- "0..*" Sessao : é composto por
    Sessao "0..*" --> "1" Local : ocorre em

    Participante "1" --> "0..*" Inscricao : realiza
    Sessao "1" --> "0..*" Inscricao : recebe
    Inscricao "1" --> "0..1" Presenca : é comprovada por
    Usuario "1" --> "0..*" Presenca : registra
    Presenca "1" --> "0..1" Certificado : dá direito a

    Participante "1" --> "0..*" Voluntariado : atua como
    Evento "1" --> "0..*" Voluntariado : conta com

    Sessao "1" --> "0..*" Evidencia : é comprovada por
    Organizador "1" --> "0..*" Evidencia : envia

    Organizador "1" --> "0..*" ListaAtividadesComplementares : gera
    ListaAtividadesComplementares "0..*" --> "1" Evento : refere-se a
    ListaAtividadesComplementares "0..*" --> "0..*" Presenca : relaciona
    ListaAtividadesComplementares "0..*" --> "0..*" Voluntariado : relaciona

    Organizador "1" --> "0..*" RelatorioGestao : elabora
    RelatorioGestao "0..*" --> "0..*" Evento : consolida
```
