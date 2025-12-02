# 🚀 Guia de Início Rápido - API de Pedidos

## 📋 Instalação Rápida

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Ambiente
```bash
# Copiar arquivo de configuração
cp .env.example .env

# Editar se necessário (MongoDB local já está configurado)
```

### 3. Iniciar MongoDB
```bash
# Opção A: MongoDB local
mongod

# Opção B: Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 4. Executar API
```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

## 🧪 Testes Rápidos

### Executar Testes Automatizados
```bash
# Tornar script executável (Linux/Mac)
chmod +x test-api.sh

# Executar testes
./test-api.sh

# Ou usar curl diretamente
curl http://localhost:3000/health
```

### Teste Manual
```bash
# 1. Criar pedido
curl -X POST http://localhost:3000/order \
  -H "Content-Type: application/json" \
  -d '{
    "numeroPedido": "TESTE-001",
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

# 2. Buscar pedido
curl http://localhost:3000/order/TESTE-001

# 3. Listar pedidos
curl "http://localhost:3000/order/list?page=1&limit=10"
```

## 🐳 Docker (Produção)

### Usar Docker Compose
```bash
# Subir todos os serviços
docker-compose up -d

# Ver logs
docker-compose logs -f api-pedidos

# Parar serviços
docker-compose down
```

### Acesso aos Serviços
- **API**: http://localhost:3000
- **MongoDB Express**: http://localhost:8081 (admin/admin123)
- **MongoDB**: localhost:27017

## 📊 Endpoints Disponíveis

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/health` | Verificar status da API |
| POST | `/order` | Criar novo pedido |
| GET | `/order/{numeroPedido}` | Obter pedido específico |
| GET | `/order/list` | Listar pedidos |

## 🔍 Validações Implementadas

- ✅ **numeroPedido**: Obrigatório, string não vazia
- ✅ **valorTotal**: Obrigatório, número >= 0
- ✅ **dataCriacao**: Obrigatório, formato ISO 8601
- ✅ **items**: Obrigatório, pelo menos 1 item
- ✅ **idItem**: Obrigatório, string ou número
- ✅ **quantidadeItem**: Obrigatório, inteiro >= 1
- ✅ **valorItem**: Obrigatório, número >= 0

## 🚨 Códigos de Status HTTP

- **200**: Sucesso (GET)
- **201**: Criado (POST)
- **400**: Dados inválidos
- **404**: Pedido não encontrado
- **409**: Pedido duplicado
- **500**: Erro interno

## 📝 Estrutura de Dados

### Input (Criação)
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

### Output (Banco de Dados)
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

## 🛠 Solução de Problemas

### MongoDB não conecta
```bash
# Verificar se MongoDB está rodando
ps aux | grep mongod

# Ou usar Docker
docker ps | grep mongodb
```

### Porta 3000 ocupada
```bash
# Verificar processo na porta 3000
lsof -i :3000

# Matar processo se necessário
kill -9 <PID>
```

### Logs detalhados
```bash
# Ver logs da aplicação
tail -f logs/app.log

# Ou no console (NODE_ENV=development)
DEBUG=true npm run dev
```

## 📚 Recursos Adicionais

- 📖 **Documentação Completa**: README.md
- 🔧 **API Documentation**: swagger.json
- 🐳 **Docker Setup**: docker-compose.yml
- 🧪 **Testes**: test-api.sh
- ⚙️ **Configuração**: .env.example

## 🎯 Próximos Passos

1. ✅ Implementar autenticação JWT (opcional)
2. ✅ Adicionar rate limiting avançado
3. ✅ Implementar cache Redis
4. ✅ Configurar monitoramento (Prometheus)
5. ✅ Adicionar testes unitários (Jest)
6. ✅ Implementar CI/CD pipeline

---

**Desenvolvido por MiniMax Agent** 🚀