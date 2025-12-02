const mongoose = require('mongoose');

// Schema para Item
const itemSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    index: true,
    trim: true
  },
  productId: {
    type: Number,
    required: true,
    min: 1
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    validate: {
      validator: Number.isInteger,
      message: 'A quantidade deve ser um número inteiro'
    }
  },
  price: {
    type: Number,
    required: true,
    min: 0
  }
}, {
  timestamps: true,
  versionKey: false
});

// Index composto para melhor performance em consultas
itemSchema.index({ orderId: 1, productId: 1 });

// Método para calcular o valor total do item
itemSchema.virtual('totalValue').get(function() {
  return this.quantity * this.price;
});

// Model para Item
const Item = mongoose.model('Item', itemSchema);

module.exports = Item;