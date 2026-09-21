# Arquitetura do Sistema Auditório Inteligente

## 1. Visão Geral do Sistema
O **Auditório Inteligente** é uma solução voltada para a gestão e acompanhamento em tempo real de eventos acadêmicos, controle de presença (check-in) e gestão de espaços físicos.

---

## 2. Decisões de Arquitetura

### 2.1 Stack Tecnológica e Frameworks
* **Linguagem / Runtime:** Java (JDK 17+), Html5, Css e JavaScript
* **Framework Web & API:** Spring Boot (Spring MVC, Spring Data JPA, Spring Security)
* **Gerenciamento de Dependências:** Maven
* **Documentação de API:** OpenAPI / Swagger UI

### 2.2 Banco de Dados e Persistência
* **Banco de Dados Relacional (SGBD):** PostgreSQL (Ambiente de Produção) / H2 Database (Ambiente de Testes/Desenvolvimento)
* **ORM:** Hibernate / JPA
* **Mecanismo de Migração:** Flyway

---

## 3. Estrutura de Modelagem de Dados

### 3.1 Entidades Principais

1. **Espaço (`Espaco`)**
   * `id`: Long (PK)
   * `nome`: String (ex: "Auditório Prédio U")
   * `capacidade`: Integer
   * `localizacao`: String

2. **Evento (`Evento`)**
   * `id`: Long (PK)
   * `titulo`: String (ex: "Semana da FCI")[cite: 1]
   * `descricao`: String
   * `dataInicio`: LocalDate
   * `dataFim`: LocalDate

3. **Sessão / Palestra (`Sessao`)**
   * `id`: Long (PK)
   * `titulo`: String (ex: "Palestra de Segurança")[cite: 1]
   * `descricao`: String
   * `horarioInicio`: LocalDateTime
   * `horarioFim`: LocalDateTime
   * `espaco`: Espaco (FK)
   * `evento`: Evento (FK)
   * `vagasTotais`: Integer

---

## 4. Gestão de Conflitos de Espaço Físico

Para garantir que não ocorra sobreposição de uso no mesmo espaço físico, o sistema aplica uma regra de validação no momento do cadastro ou alteração de uma **Sessão**.

### 4.1 Regra de Negócio
Não é permitido agendar duas sessões no mesmo `Espaco` cujo intervalo de tempo (`horarioInicio` a `horarioFim`) apresente sobreposição parcial ou total.

### 4.2 Condição Logica SQL / JPA
Um conflito é detectado se existir no banco uma sessão $S$ para o mesmo `espaco_id` onde:
$$\text{S.horarioInicio} < \text{novoHorarioFim} \quad \text{AND} \quad \text{S.horarioFim} > \text{novoHorarioInicio}$$

### 4.3 Exemplo de Implementação (Spring Data JPA)

```java
@Repository
public interface SessaoRepository extends JpaRepository<Sessao, Long> {

    @Query("SELECT COUNT(s) > 0 FROM Sessao s " +
           "WHERE s.espaco.id = :espacoId " +
           "AND (:sessaoId IS NULL OR s.id <> :sessaoId) " +
           "AND s.horarioInicio < :fim " +
           "AND s.horarioFim > :inicio")
    boolean existeConflitoDeHorario(
        @Param("espacoId") Long espacoId,
        @Param("inicio") LocalDateTime inicio,
        @Param("fim") LocalDateTime fim,
        @Param("sessaoId") Long sessaoId
    );
}
