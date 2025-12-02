# API de Gerenciamento de Pedidos

API RESTful desenvolvida em Node.js para gerenciar pedidos com funcionalidades completas de CRUD, validação de dados e tratamento robusto de erros.

## 🚀 Funcionalidades

- ✅ Criação de pedidos com transformação automática de dados
- ✅ Consulta de pedidos por número
- ✅ Listagem paginada de todos os pedidos
- ✅ Validação rigorosa de dados de entrada
- ✅ Transformação de campos conforme especificação
- ✅ Tratamento robusto de erros HTTP
- ✅ Logging detalhado de requisições
- ✅ Documentação integrada
- ✅ Estrutura modular e escalável

## 📋 Requisitos

- Node.js >= 14.0.0
- MongoDB >= 4.4.0

## 🛠 Instalação

1. **Clonar e instalar dependências:**
```bash
npm install
```

2. **Configurar variáveis de ambiente:**
```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar configurações do MongoDB no arquivo .env
```

3. **Iniciar MongoDB:**
```bash
# MongoDB local
mongod

# Ou usando Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

4. **Iniciar servidor:**
```bash
# Desenvolvimento (com hot reload)
npm run dev

# Produção
npm start
```

## 🌐 Endpoints da API

### Base URL
```
http://localhost:3000
```

### 1. Criar Pedido (Obrigatório)
**Endpoint:** `POST /order`  
**Descrição:** Cria um novo pedido com transformação automática de dados

**Exemplo de requisição:**
```bash
curl --location 'http://localhost:3000/order' \
  --header 'Content-Type: application/json' \
  --data '{
    "numeroPedido": "v10089015vdb-01",
    "valorTotal": 10000,
    "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
    "items": [
      {
        "idItem": "2434",
        "quantidadeItem": 1,
        "valorItem": 1000
      }
    ]
  }'
```

**Resposta de sucesso (201):**
```json
{
  "success": true,
  "message": "Pedido criado com sucesso",
  "data": {
    "orderId": "v10089015vdb-01",
    "value": 10000,
    "creationDate": "2023-07-19T12:24:11.529Z",
    "items": [
      {
        "productId": 2434,
        "quantity": 1,
        "price": 1000
      }
    ]
  }
}
```

### 2. Obter Pedido Específico (Obrigatório)
**Endpoint:** `GET /order/:numeroPedido`  
**Descrição:** Retorna os dados de um pedido específico

**Exemplo de requisição:**
```bash
curl --location 'http://localhost:3000/order/v10089015vdb-01'
```

**Resposta de sucesso (200):**
```json
{
  "success": true,
  "message": "Pedido encontrado",
  "data": {
    "orderId": "v10089015vdb-01",
    "value": 10000,
    "creationDate": "2023-07-19T12:24:11.529Z",
    "items": [
      {
        "productId": 2434,
        "quantity": 1,
        "price": 1000
      }
    ]
  }
}
```

### 3. Listar Todos os Pedidos (Opcional)
**Endpoint:** `GET /order/list`  
**Descrição:** Lista todos os pedidos com paginação

**Parâmetros opcionais:**
- `page`: Número da página (padrão: 1)
- `limit`: Items por página (padrão: 10, máximo: 100)

**Exemplo de requisição:**
```bash
curl --location 'http://localhost:3000/order/list?page=1&limit=10'
```

**Resposta de sucesso (200):**
```json
{
  "success": true,
  "message": "2 pedido(s) encontrado(s)",
  "data": {
    "orders": [
      {
        "orderId": "v10089015vdb-01",
        "value": 10000,
        "creationDate": "2023-07-19T12:24:11.529Z",
        "items": [
          {
            "productId": 2434,
            "quantity": 1,
            "price": 1000
          }
        ]
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 1,
      "totalOrders": 2,
      "ordersPerPage": 10,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

### 4. Health Check
**Endpoint:** `GET /health`  
**Descrição:** Verifica o status da API e conectividade do banco

**Resposta de sucesso (200):**
```json
{
  "status": "OK",
  "timestamp": "2023-07-19T12:24:11.529Z",
  "uptime": 3600,
  "message": "API de Pedidos está funcionando"
}
```

## 🔄 Transformação de Dados

A API realiza automaticamente a transformação dos dados de entrada para o formato do banco:

### Dados de Entrada (Input)
```json
{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 10000,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [
    {
      "idItem": "2434",
      "quantidadeItem": 1,
      "valorItem": 1000
    }
  ]
}
```

### Dados Transformados (Output)
```json
{
  "orderId": "v10089015vdb-01",
  "value": 10000,
  "creationDate": "2023-07-19T12:24:11.529Z",
  "items": [
    {
      "productId": 2434,
      "quantity": 1,
      "price": 1000
    }
  ]
}
```

## 📊 Estrutura do Banco de Dados

### Collection: Orders
```javascript
{
  orderId: String (único),
  value: Number,
  creationDate: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Collection: Items
```javascript
{
  orderId: String (referência para Order),
  productId: Number,
  quantity: Number,
  price: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 🚨 Códigos de Status HTTP

| Código | Descrição | Uso |
|--------|-----------|-----|
| 200 | OK | Requisições bem-sucedidas (GET) |
| 201 | Created | Recurso criado com sucesso (POST) |
| 400 | Bad Request | Dados de entrada inválidos |
| 404 | Not Found | Pedido não encontrado |
| 409 | Conflict | Pedido duplicado |
| 500 | Internal Server Error | Erro interno do servidor |

## 🛡 Tratamento de Erros

### Exemplo de resposta de erro:
```json
{
  "success": false,
  "error": "Dados de entrada inválidos",
  "message": "Erro na validação dos dados",
  "details": [
    "numeroPedido é obrigatório",
    "valorTotal deve ser maior ou igual a zero"
  ]
}
```

## 📚 Estrutura do Projeto

```
api-pedidos/
├── models/
│   ├── Order.js          # Modelo Order com transformações
│   └── Item.js           # Modelo Item
├── routes/
│   └── orders.js         # Rotas da API
├── middleware/
│   └── errorHandler.js   # Tratamento centralizado de erros
├── package.json          # Dependências e scripts
├── server.js            # Servidor principal
└── .env                 # Variáveis de ambiente
```

## 🔧 Configuração do MongoDB

### MongoDB Local
```bash
# Instalar MongoDB Community Edition
# Iniciar serviço
sudo systemctl start mongod

# Ou executar diretamente
mongod --dbpath /path/to/data
```

### MongoDB Atlas (Cloud)
1. Criar conta no [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Criar cluster gratuito
3. Obter string de conexão
4. Atualizar `MONGODB_URI` no arquivo `.env`

### Docker
```bash
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -v mongodb_data:/data/db \
  mongo:latest
```

## 🧪 Testando a API

### 1. Criar um pedido:
```bash
curl -X POST http://localhost:3000/order \
  -H "Content-Type: application/json" \
  -d '{
    "numeroPedido": "TEST-001",
    "valorTotal": 150.50,
    "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
    "items": [
      {
        "idItem": "123",
        "quantidadeItem": 2,
        "valorItem": 75.25
      }
    ]
  }'
```

### 2. Buscar o pedido:
```bash
curl http://localhost:3000/order/TEST-001
```

### 3. Listar todos os pedidos:
```bash
curl "http://localhost:3000/order/list?page=1&limit=10"
```

## 📈 Recursos Adicionais Implementados

- ✅ **Logging detalhado** com Morgan
- ✅ **Headers de segurança** com Helmet
- ✅ **CORS configurado** para desenvolvimento
- ✅ **Validação rigorosa** com Joi
- ✅ **Transformação automática** de dados
- ✅ **Paginação** em listagens
- ✅ **Índices otimizados** no MongoDB
- ✅ **Estrutura modular** e escalável

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adicionar nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor

Desenvolvido por MiniMax Agent