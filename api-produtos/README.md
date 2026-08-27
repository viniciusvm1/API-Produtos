# API de Produtos

API REST para cadastro, consulta, atualização e exclusão de produtos. O projeto usa apenas recursos nativos do Node.js e armazena os dados localmente em JSON.

## Requisitos

- Node.js 20 ou superior

## Como executar

No Windows, abra `iniciar-api.bat` com dois cliques ou execute:

```powershell
.\iniciar-api.bat
```

Também é possível iniciar diretamente, sem depender do script do npm:

```powershell
node src/server.js
```

Em terminais onde o npm está liberado, use `npm start`.

A API ficará disponível em `http://localhost:3000`.
Se essa porta já estiver ocupada, o servidor tentará automaticamente as próximas portas
e mostrará no terminal o endereço utilizado.

Para executar os testes:

```bash
npm test
```

## Modelo de produto

```json
{
  "name": "Teclado mecânico",
  "description": "Teclado ABNT2 com switches azuis",
  "price": 299.9,
  "stock": 10,
  "active": true
}
```

`name`, `price` e `stock` são obrigatórios no cadastro. O campo `active` é opcional e assume `true` por padrão.

## Rotas

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/health` | Verifica a disponibilidade da API |
| `POST` | `/products` | Cadastra um produto |
| `GET` | `/products` | Lista os produtos |
| `GET` | `/products/:id` | Consulta um produto |
| `PUT` | `/products/:id` | Substitui os dados editáveis do produto |
| `PATCH` | `/products/:id` | Atualiza parcialmente um produto |
| `DELETE` | `/products/:id` | Exclui um produto |

A listagem aceita os filtros `search` e `active`. Exemplo: `GET /products?search=teclado&active=true`.

## Exemplo de cadastro

```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Teclado mecânico","price":299.90,"stock":10}'
```

## Configuração opcional

As variáveis disponíveis estão documentadas no arquivo `.env.example`. O Node.js pode carregá-las com:

```bash
node --env-file=.env src/server.js
```
