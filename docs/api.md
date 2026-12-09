# Documentação da API REST — VagaLume

Base URL: `http://localhost:3000`

Todas as respostas de erro seguem o padrão `{ "erro": "Mensagem descritiva" }`.

## 1. Autenticação (`/auth`)

| Método | Caminho | Descrição | Status Possíveis | Exige Login? |
| :--- | :--- | :--- | :--- | :---: |
| `POST` | `/auth/register` | Cadastra usuário (`candidato` ou `empresa`) com senha hash | `201`, `400`, `409` | Não |
| `POST` | `/auth/login` | Autentica credenciais e cria sessão via cookie | `200`, `400`, `401` | Não |
| `GET` | `/auth/me` | Retorna os dados do usuário autenticado e seu perfil | `200`, `401` | Sim |
| `POST` | `/auth/logout` | Encerra a sessão no servidor e limpa o cookie | `204` | Não |

## 2. Empresas (`/empresas`)

| Método | Caminho | Descrição | Status Possíveis | Exige Login? |
| :--- | :--- | :--- | :--- | :---: |
| `GET` | `/empresas` | Lista todas as empresas cadastradas | `200` | Não |
| `GET` | `/empresas/:id` | Detalha uma empresa pelo ID | `200`, `400`, `404` | Não |
| `POST` | `/empresas` | Cadastra nova empresa | `201`, `400`, `401`, `403`, `409` | Sim (`admin`) |

## 3. Vagas (`/vagas`)

| Método | Caminho | Descrição | Status Possíveis | Exige Login? |
| :--- | :--- | :--- | :--- | :---: |
| `GET` | `/vagas` | Lista vagas com filtros `?area=`, `?modalidade=`, `?salarioMin=` e `?status=` | `200` | Não |
| `GET` | `/vagas/:id` | Busca detalhes de uma vaga específica | `200`, `400`, `404` | Não |
| `GET` | `/vagas/:id/candidaturas` | Lista candidaturas recebidas por uma vaga | `200`, `400`, `401`, `403`, `404` | Sim (`empresa` dona / `admin`) |
| `POST` | `/vagas` | Cria uma nova vaga (retorna header `Location`) | `201`, `400`, `401`, `403` | Sim (`empresa` / `admin`) |
| `PUT` | `/vagas/:id` | Atualiza dados ou status (`aberta`/`encerrada`) de uma vaga | `200`, `400`, `401`, `403`, `404` | Sim (`empresa` dona / `admin`) |
| `DELETE` | `/vagas/:id` | Remove uma vaga | `204`, `400`, `401`, `403`, `404` | Sim (`admin`) |

## 4. Candidatos (`/candidatos`) e Candidaturas (`/candidaturas`)

| Método | Caminho | Descrição | Status Possíveis | Exige Login? |
| :--- | :--- | :--- | :--- | :---: |
| `GET` | `/candidatos` | Lista candidatos cadastrados | `200`, `401` | Sim |
| `GET` | `/candidatos/:id/candidaturas` | Lista histórico de candidaturas do candidato | `200`, `401`, `403` | Sim (próprio / `admin`) |
| `GET` | `/candidaturas` | Lista candidaturas conforme o perfil logado | `200`, `401` | Sim |
| `POST` | `/candidaturas` | Registra candidatura em vaga aberta | `201`, `400`, `401`, `403`, `404`, `409` | Sim (`candidato`) |
| `PATCH` | `/candidaturas/:id/status` | Atualiza andamento (`em_analise`, `aprovada`, `recusada`) | `200`, `400`, `401`, `403`, `404` | Sim (`empresa` dona / `admin`) |
| `DELETE` | `/candidaturas/:id` | Cancela uma candidatura enviada | `204`, `400`, `401`, `403`, `404` | Sim (`candidato` dono / `admin`) |
