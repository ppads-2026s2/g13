<img width="1354" height="1329" alt="modelo_de_dominio" src="https://github.com/user-attachments/assets/76037321-627f-4779-bbe1-0924a7452423" />

```text
@startuml
skinparam classAttributeIconSize 0
skinparam monochrome true
skinparam packageStyle rectangle
skinparam shadowing false

enum TipoUsuario {
  ORGANIZADOR_EXTENSAO
  DIRETORIA
  ALUNO_FCI
  ALUNO_EXTERNO
  CONVIDADO
}

enum TipoLocal {
  FISICO
  VIRTUAL
}

enum StatusInscricao {
  CONFIRMADA
  EM_FILA_ESPERA
  CANCELADA
  COMPARECEU
}

enum MetodoCheckIn {
  CHIP_MIFARE
  DIGITACAO_RA
  MANUAL_ADMIN
}

abstract class Usuario {
  - id: UUID
  - nome: String
  - email: String
  - tipo: TipoUsuario
  + autenticar(): Boolean
}

class Organizador extends Usuario {
  - matriculaFuncional: String
  - cargo: String
  + criarEvento(evento: Evento): void
  + alocarLocal(evento: Evento, local: Local): Boolean
  + anexarEvidencia(evento: Evento, ev: Evidencia): void
  + gerarRelatorioGestao(): Relatorio
  + exportarListaAcApo(evento: Evento): DocumentoExportavel
}

class Participante extends Usuario {
  - ra: String
  - chipMifareUid: String
  - unidadeOrigem: String
  + inscrever(evento: Evento): Inscricao
  + cancelarInscricao(inscricao: Inscricao): void
  + emitirCertificado(evento: Evento): Certificado
}

abstract class Local {
  - id: UUID
  - identificador: String
  - tipo: TipoLocal
  + isDisponivel(inicio: DateTime, fim: DateTime): Boolean
}

class LocalFisico extends Local {
  - predio: String
  - sala: String
  - capacidadeMaxima: Integer
  - restricoesAgenda: String
}

class LocalVirtual extends Local {
  - plataforma: String
  - urlAcesso: String
}

class Evento {
  - id: UUID
  - titulo: String
  - descricao: String
  - dataHoraInicio: DateTime
  - dataHoraFim: DateTime
  - vagasMaximas: Integer
  - cargaHorariaAcApo: Integer
  - permiteFilaEspera: Boolean
  + getVagasDisponiveis(): Integer
  + promoverProximoFila(): void
  + encerrarEvento(): void
}

class Inscricao {
  - id: UUID
  - dataHoraRegistro: DateTime
  - status: StatusInscricao
  - posicaoFila: Integer
  + confirmar(): void
  + cancelar(): void
  + promover(): void
}

class CheckIn {
  - id: UUID
  - dataHoraCheckIn: DateTime
  - metodo: MetodoCheckIn
  - identificadorLeitura: String
  + registrarPresenca(): Boolean
}

class Certificado {
  - id: UUID
  - codigoAutenticacaoHash: String
  - dataEmissao: DateTime
  - cargaHoraria: Integer
  - urlValidacao: String
  + validarAutenticidade(hash: String): Boolean
}

class Evidencia {
  - id: UUID
  - descricao: String
  - dataUpload: DateTime
  - arquivoUrl: String
  - hashArquivo: String
}

' Relacionamentos com Enums (Usa / Tipado por)
Usuario ..> TipoUsuario : usa
Local ..> TipoLocal : usa
Inscricao ..> StatusInscricao : usa
CheckIn ..> MetodoCheckIn : usa

' Relacionamentos Estruturais
Evento "0..1" *-- "0..*" Evento : subeventos / atividades
Evento "0..*" --> "0..1" Local : alocado em
Organizador "1" --> "0..*" Evento : gerencia

Participante "1" -- "0..*" Inscricao : realiza
Evento "1" -- "0..*" Inscricao : possui

Inscricao "1" <.. "0..1" CheckIn : valida e confirma
Participante "1" <-- "0..*" CheckIn : registrado para

Inscricao "1" <.. "0..1" Certificado : concede
Evento "1" <-- "0..*" Certificado : referente a

Evento "1" *-- "0..*" Evidencia : comprova
Organizador "1" --> "0..*" Evidencia : envia

@enduml
```
