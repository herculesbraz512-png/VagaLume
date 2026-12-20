# VagaLume — Portal de Vagas de Emprego

Sua próxima oportunidade começa aqui!

O **VagaLume** é um sistema web completo desenvolvido para a disciplina de **Desenvolvimento Web 2** (IFCE – Campus Maranguape, Prof. Kaio Jonathas), baseado no **Tema 6: Vagas de Emprego**. A plataforma permite que empresas publiquem vagas e avaliem candidaturas, enquanto candidatos filtram oportunidades e acompanham o andamento de suas inscrições.

## Integrantes
- Nathiara
- Raquel
- Hercules
- Lucynara

## Documentação Complementar
- [Documentação dos Endpoints (API)](docs/api.md)
- [Diagrama Entidade-Relacionamento (Mermaid)](docs/diagrama.md)

## Como Executar o Projeto

1. Acesse a pasta do servidor e instale as dependências:
   ```bash
   cd backend
   npm install
   ```
2. Popule o banco de dados SQLite com dados e usuários iniciais:
   ```bash
   npm run seed
   ```
3. Inicie a API:
   ```bash
   npm run dev
   ```
4. Abra o arquivo `frontend/index.html` utilizando a extensão **Live Server** do VS Code no endereço exato `http://localhost:5500`.

## Usuários de Teste (Seed)

| Perfil (`papel`) | E-mail | Senha | Permissões no Sistema |
| :--- | :--- | :--- | :--- |
| **Administrador (`admin`)** | `admin@vagalume.com` | `admin123` | Acesso total, exclusão de vagas e gestão geral |
| **Empresa (`empresa`)** | `empresa@vagalume.com` | `empresa123` | Publica/edita suas vagas e avalia candidaturas recebidas |
| **Candidato (`candidato`)** | `candidato@vagalume.com` | `candidato123` | Candidata-se a vagas abertas e acompanha suas inscrições |

## Regras de Negócio Implementadas
1. **Candidatura duplicada (`409 Conflict`):** Um candidato não pode se candidatar duas vezes à mesma vaga.
2. **Vaga encerrada (`409 Conflict`):** Não é permitido enviar candidaturas para vagas com status `encerrada`.
3. **Propriedade da vaga (`403 Forbidden`):** Uma empresa só pode editar suas próprias vagas e alterar o status de candidaturas vinculadas às suas vagas.
4. **Fluxo de status (`400 Bad Request`):** O status da candidatura só avança (`enviada` -> `em_analise` -> `aprovada` ou `recusada`), nunca retrocede.

## Tabela de Testes de Acesso e Regras de Negócio

| # | Cenário Testado | Requisição | Status Esperado | Status Obtido |
| :- | :--- | :--- | :---: | :---: |
| 1 | Leitura pública sem login | `GET /vagas` | `200` | `200` |
| 2 | Tentativa de escrita sem login | `POST /vagas` | `401` | `401` |
| 3 | Cadastro com senha curta (< 6 caracteres) | `POST /auth/register` | `400` | `400` |
| 4 | Cadastro com e-mail duplicado | `POST /auth/register` | `409` | `409` |
| 5 | Login com senha incorreta | `POST /auth/login` | `401` | `401` |
| 6 | Publicação de vaga como `empresa` | `POST /vagas` | `201` | `201` |
| 7 | Tentativa de exclusão como `candidato` | `DELETE /vagas/1` | `403` | `403` |
| 8 | Candidatura duplicada na mesma vaga | `POST /candidaturas` | `409` | `409` |
| 9 | Candidatura em vaga encerrada | `POST /candidaturas` | `409` | `409` |
| 10 | Exclusão de vaga como `admin` | `DELETE /vagas/1` | `204` | `204` |
