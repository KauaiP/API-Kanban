# Project Manager API

API REST da **Project Manager**, uma plataforma de gerenciamento de projetos baseada em quadros Kanban. Ela gerencia usuários, tarefas, projetos e o histórico de ações, para ser consumida futuramente por uma interface web.

**Tecnologias:** Node.js, NestJS, TypeScript, MongoDB (Mongoose), Docker e Docker Compose.

## Como rodar

Pré-requisito: Docker com Docker Compose.

```bash
git clone https://github.com/KauaiP/API-Kanban.git
cd API-Kanban
docker compose up -d --build
```

A API sobe em `http://localhost:3000` e o MongoDB em `localhost:27017`. As variáveis de ambiente já estão definidas no `docker-compose.yml`, então nenhum `.env` é necessário.

> O container da API roda com o usuário `1000:1000` para que os arquivos gerados na pasta do projeto pertençam ao seu usuário. Se o seu usuário no Linux tiver outro id (`id -u`), ajuste o campo `user` no `docker-compose.yml`.

## Rotas

### Usuários

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/users` | Cadastra um usuário |
| `GET` | `/users` | Lista todos os usuários |
| `GET` | `/users/:id` | Consulta um usuário |
| `PATCH` | `/users/:id` | Atualiza um usuário |
| `DELETE` | `/users/:id` | Remove um usuário |

### Tarefas

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/tasks` | Cria uma tarefa |
| `GET` | `/tasks` | Lista todas as tarefas |
| `GET` | `/tasks/:id` | Consulta uma tarefa |
| `PATCH` | `/tasks/:id` | Atualiza os dados de uma tarefa |
| `DELETE` | `/tasks/:id` | Remove uma tarefa |
| `PATCH` | `/tasks/:id/status` | Altera o status (coluna do Kanban) |
| `PATCH` | `/tasks/:id/progress` | Atualiza o progresso (%) |
| `POST` | `/tasks/:id/members` | Associa um ou mais usuários à tarefa |
| `DELETE` | `/tasks/:id/members/:userId` | Remove um usuário da tarefa |

### Projetos

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/projects` | Cria um projeto |
| `GET` | `/projects` | Lista todos os projetos |
| `GET` | `/projects/:id` | Consulta um projeto, com as suas tarefas |
| `PATCH` | `/projects/:id` | Atualiza um projeto |
| `DELETE` | `/projects/:id` | Remove um projeto (só se não tiver tarefas) |

### Ações (histórico)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/actions` | Lista as ações registradas, da mais recente para a mais antiga |
| `GET` | `/actions/:id` | Consulta uma ação |

### Exemplo: criar uma tarefa

```http
POST http://localhost:3000/tasks
Content-Type: application/json

{
  "title": "Tela de login",
  "description": "Criar a tela de login do sistema",
  "status": "to_do",
  "priority": "high",
  "progress": 0,
  "creatorUser": "<id do usuário criador>",
  "members": ["<id de um usuário>"],
  "startDate": "2026-12-22",
  "endDate": "2026-12-30",
  "project": "<id de um projeto (opcional)>"
}
```

### Valores aceitos

| Campo | Valores |
|---|---|
| `status` (tarefa) | `to_do`, `in_progress`, `done` |
| `priority` (tarefa) | `low`, `mid`, `high` |
| `communication` (usuário) | `new_task`, `new_team_members`, `weekly_reports` |

Datas seguem o formato ISO 8601 (`2026-12-22` ou `2026-12-22T10:00:00-03:00`).

## Regras de negócio

As regras pedidas no desafio:

- Toda tarefa tem um usuário criador, e a API confere se ele existe.
- O status aceita apenas os valores do Kanban: `to_do`, `in_progress` e `done`.
- O progresso deve estar entre 0 e 100.
- Uma tarefa pode ter um ou mais participantes.
- Todos os dados de entrada são validados por DTOs antes de serem salvos.

## Decisões além do que foi pedido

- **Histórico de ações automático:** toda mudança em uma tarefa (criação, edição, remoção, mudança de status, progresso e participantes) gera uma ação registrada pela própria API, com tipo, descrição, usuários afetados e a tarefa relacionada. O cliente só consegue ler o histórico. Como ainda não há autenticação, o autor da ação (`performedBy`) fica como `null` por padrão.
- **Projetos:** módulo extra, baseado no protótipo do Figma. A tarefa guarda o projeto ao qual pertence (campo obrigatório `project`), e a consulta de um projeto traz as tarefas dele. Um projeto com tarefas não pode ser removido.
- **Rotas dedicadas** para status, progresso e participantes, cada uma com seu próprio DTO. O status só pode ser alterado pela rota `/status`.
- **Remoção de participantes** de uma tarefa, para desfazer uma associação.
- **Integridade dos dados:**
  - os participantes informados precisam existir no banco;
  - o usuário criador de uma tarefa não pode ser alterado;
  - a data de término não pode ser anterior à data de início, inclusive em atualizações parciais;
  - a data de conclusão (`completedAt`) é registrada quando a tarefa vai para `done`.
- **Senha protegida:** a senha do usuário é salva como hash (`scrypt`, com salt) e nunca aparece nas respostas.
- **Campos únicos:** e-mail e redes sociais (`x`, `instagram`, `linkedin`) não se repetem entre usuários; as redes sociais são opcionais.
- **Tratamento de erros global:** um exception filter padroniza todas as respostas de erro (`statusCode`, `message`, `path`, `timestamp`) e converte erros do MongoDB em status HTTP adequados, como 409 para valores duplicados e 400 para IDs inválidos.

## Estrutura

```
src/
├── common/      # filtro global de exceções
├── users/       # usuários
├── tasks/       # tarefas do Kanban
├── projects/    # projetos
└── actions/     # histórico de ações
```

Cada módulo segue a mesma organização: `schemas/`, `dto/`, `enums/`, controller, service e module.
