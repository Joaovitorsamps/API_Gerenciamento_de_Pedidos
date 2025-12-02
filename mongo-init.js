// Script de inicialização do MongoDB
// Este script é executado automaticamente quando o container MongoDB é iniciado pela primeira vez

// Selecionar banco de dados
db = db.getSiblingDB('api-pedidos');

// Criar usuário para a aplicação
db.createUser({
  user: 'pedidos_user',
  pwd: 'pedidos_password',
  roles: [
    {
      role: 'readWrite',
      db: 'api-pedidos'
    }
  ]
});

// Criar collections com índices para otimização
db.createCollection('orders');
db.orders.createIndex({ "orderId": 1 }, { unique: true });

db.createCollection('items');
db.items.createIndex({ "orderId": 1 });
db.items.createIndex({ "orderId": 1, "productId": 1 });

// Inserir dados de exemplo
db.orders.insertOne({
  "orderId": "EXEMPLO-001",
  "value": 150.50,
  "creationDate": new Date("2023-07-19T12:24:11.529Z"),
  "createdAt": new Date(),
  "updatedAt": new Date()
});

db.items.insertOne({
  "orderId": "EXEMPLO-001",
  "productId": 123,
  "quantity": 2,
  "price": 75.25,
  "createdAt": new Date(),
  "updatedAt": new Date()
});

// Mensagem de confirmação
print('✅ Banco de dados inicializado com sucesso!');
print('📊 Database: api-pedidos');
print('👤 Usuário: pedidos_user');
print('📋 Collections criadas: orders, items');
print('📝 Dados de exemplo inseridos');