# Diagrama Entidade-Relacionamento — VagaLume

```mermaid
erDiagram
    USUARIOS ||--o| EMPRESAS : "possui perfil"
    USUARIOS ||--o| CANDIDATOS : "possui perfil"
    EMPRESAS ||--o{ VAGAS : "publica"
    VAGAS ||--o{ CANDIDATURAS : "recebe"
    CANDIDATOS ||--o{ CANDIDATURAS : "realiza"

    USUARIOS {
        int id PK
        string email UK
        string senha_hash
        string papel "admin | empresa | candidato"
    }

    EMPRESAS {
        int id PK
        int usuario_id FK
        string nome UK
        string area
        string cidade
    }

    CANDIDATOS {
        int id PK
        int usuario_id FK
        string nome
        string email UK
        string area
        string resumo
    }

    VAGAS {
        int id PK
        int empresa_id FK
        string titulo
        string area
        string modalidade "presencial | hibrido | remoto"
        real salario
        string status "aberta | encerrada"
    }

    CANDIDATURAS {
        int id PK
        int candidato_id FK
        int vaga_id FK
        string data
        string status "enviada | em_analise | aprovada | recusada"
    }
```
