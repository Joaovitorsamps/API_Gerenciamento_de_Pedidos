const mongoose = require('mongoose');

// Schema para Order
const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true,
    validate: {
      validator: function(v) {
        // Valida se orderId não está vazio e tem formato básico
        return v && v.trim().length > 0;
      },
      message: 'OrderId é obrigatório e deve ser uma string não vazia'
    }
  },
  value: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isFinite,
      message: 'Value deve ser um número válido'
    }
  },
  creationDate: {
    type: Date,
    required: true,
    default: Date.now,
    validate: {
      validator: function(v) {
        // Valida se é uma data válida
        return v instanceof Date && !isNaN(v);
      },
      message: 'creationDate deve ser uma data válida'
    }
  }
}, {
  timestamps: true,
  versionKey: false
});

// Index único para orderId
orderSchema.index({ orderId: 1 }, { unique: true });

// Método estático para criar pedido com transformação de dados
orderSchema.statics.createFromInput = async function(orderData, items) {
  try {
    // Transformação dos dados conforme especificação
    const transformedOrder = {
      orderId: orderData.numeroPedido,
      value: orderData.valorTotal,
      creationDate: new Date(orderData.dataCriacao)
    };

    // Validar transformação
    if (!transformedOrder.orderId || transformedOrder.orderId.trim() === '') {
      throw new Error('numeroPedido é obrigatório para criação do pedido');
    }

    if (transformedOrder.value < 0) {
      throw new Error('valorTotal deve ser um número positivo');
    }

    // Verificar se pedido já existe
    const existingOrder = await this.findOne({ orderId: transformedOrder.orderId });
    if (existingOrder) {
      throw new Error(`Pedido com ID ${transformedOrder.orderId} já existe`);
    }

    // Criar novo pedido
    const order = new this(transformedOrder);
    const savedOrder = await order.save();

    // Associar items ao pedido
    if (items && items.length > 0) {
      const Item = require('./Item');
      const itemsToCreate = items.map(item => ({
        orderId: savedOrder.orderId,
        productId: parseInt(item.idItem),
        quantity: parseInt(item.quantidadeItem),
        price: parseFloat(item.valorItem)
      }));

      await Item.insertMany(itemsToCreate);
    }

    return savedOrder;
  } catch (error) {
    throw error;
  }
};

// Método para obter pedido completo com items
orderSchema.methods.getFullOrder = async function() {
  const Item = require('./Item');
  const items = await Item.find({ orderId: this.orderId }).lean();
  
  return {
    orderId: this.orderId,
    value: this.value,
    creationDate: this.creationDate,
    items: items.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      price: item.price
    }))
  };
};

// Model para Order
const Order = mongoose.model('Order', orderSchema);

module.exports = Order;