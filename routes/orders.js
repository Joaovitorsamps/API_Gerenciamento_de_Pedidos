const express = require('express');
const Joi = require('joi');
const Order = require('../models/Order');
const Item = require('../models/Item');

const router = express.Router();

// Schema de validação para criação de pedido
const createOrderSchema = Joi.object({
  numeroPedido: Joi.string().min(1).max(100).required()
    .messages({
      'string.empty': 'numeroPedido é obrigatório',
      'any.required': 'numeroPedido é obrigatório',
      'string.max': 'numeroPedido deve ter no máximo 100 caracteres'
    }),
  valorTotal: Joi.number().min(0).required()
    .messages({
      'number.base': 'valorTotal deve ser um número',
      'number.min': 'valorTotal deve ser maior ou igual a zero',
      'any.required': 'valorTotal é obrigatório'
    }),
  dataCriacao: Joi.string().isoDate().required()
    .messages({
      'string.isoDate': 'dataCriacao deve estar no formato ISO 8601',
      'any.required': 'dataCriacao é obrigatório'
    }),
  items: Joi.array().items(
    Joi.object({
      idItem: Joi.alternatives().try(
        Joi.string().trim(),
        Joi.number().integer().min(1)
      ).required()
      .messages({
        'any.required': 'idItem é obrigatório',
        'alternatives.match': 'idItem deve ser um número inteiro ou string válida'
      }),
      quantidadeItem: Joi.number().integer().min(1).required()
      .messages({
        'number.base': 'quantidadeItem deve ser um número',
        'number.integer': 'quantidadeItem deve ser um número inteiro',
        'number.min': 'quantidadeItem deve ser maior que zero',
        'any.required': 'quantidadeItem é obrigatório'
      }),
      valorItem: Joi.number().min(0).required()
      .messages({
        'number.base': 'valorItem deve ser um número',
        'number.min': 'valorItem deve ser maior ou igual a zero',
        'any.required': 'valorItem é obrigatório'
      })
    })
  ).min(1).required()
  .messages({
    'array.min': 'Deve haver pelo menos um item no pedido',
    'any.required': 'items é obrigatório'
  })
});

/**
 * POST /order
 * Criar um novo pedido
 */
router.post('/', async (req, res, next) => {
  try {
    // Validar dados de entrada
    const { error, value } = createOrderSchema.validate(req.body, { 
      abortEarly: false,
      stripUnknown: true 
    });
    
    if (error) {
      const errorMessages = error.details.map(detail => detail.message);
      return res.status(400).json({
        success: false,
        error: 'Dados de entrada inválidos',
        message: 'Erro na validação dos dados',
        details: errorMessages
      });
    }

    // Criar pedido com transformação de dados
    const order = await Order.createFromInput(value, value.items);
    
    // Retornar pedido criado
    const fullOrder = await order.getFullOrder();
    
    res.status(201).json({
      success: true,
      message: 'Pedido criado com sucesso',
      data: fullOrder
    });

  } catch (error) {
    // Se for erro de duplicidade, retornar 409
    if (error.message.includes('já existe') || error.message.includes('already exists')) {
      error.statusCode = 409;
    }
    next(error);
  }
});

/**
 * GET /order/:numeroPedido
 * Obter dados de um pedido específico pelo número do pedido
 */
router.get('/:numeroPedido', async (req, res, next) => {
  try {
    const { numeroPedido } = req.params;
    
    // Validação básica do parâmetro
    if (!numeroPedido || numeroPedido.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Parâmetro inválido',
        message: 'numeroPedido é obrigatório'
      });
    }

    // Buscar pedido no banco
    const order = await Order.findOne({ orderId: numeroPedido });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Pedido não encontrado',
        message: `Nenhum pedido encontrado com o número: ${numeroPedido}`
      });
    }

    // Obter pedido completo com items
    const fullOrder = await order.getFullOrder();
    
    res.status(200).json({
      success: true,
      message: 'Pedido encontrado',
      data: fullOrder
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /order/list
 * Listar todos os pedidos (opcional)
 */
router.get('/list', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    // Buscar pedidos com paginação
    const [orders, total] = await Promise.all([
      Order.find({})
        .sort({ creationDate: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments({})
    ]);

    // Para cada pedido, buscar seus items
    const orderIds = orders.map(order => order.orderId);
    const items = await Item.find({ orderId: { $in: orderIds } }).lean();
    
    // Agrupar items por pedido
    const itemsByOrder = items.reduce((acc, item) => {
      if (!acc[item.orderId]) acc[item.orderId] = [];
      acc[item.orderId].push({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price
      });
      return acc;
    }, {});

    // Montar resposta final
    const ordersWithItems = orders.map(order => ({
      orderId: order.orderId,
      value: order.value,
      creationDate: order.creationDate,
      items: itemsByOrder[order.orderId] || []
    }));

    const totalPages = Math.ceil(total / limit);
    
    res.status(200).json({
      success: true,
      message: `${ordersWithItems.length} pedido(s) encontrado(s)`,
      data: {
        orders: ordersWithItems,
        pagination: {
          currentPage: page,
          totalPages: totalPages,
          totalOrders: total,
          ordersPerPage: limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;