const Order = require('../models/Order');
const Product = require('../models/Product');

async function createOrder(req, res) {
  try {
    // Support both 'items' and 'orderItems' formats for compatibility
    const items = req.body.items || req.body.orderItems || [];

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order items are required' });
    }

    const productIds = items.map((i) => i.product || i.productId).filter(Boolean);
    const products = await Product.find({ _id: { $in: productIds }, isActive: true });
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const productId = item.product || item.productId;
      const product = productMap.get(String(productId));
      
      if (!product) {
        return res
          .status(400)
          .json({ message: `Product not found: ${productId}` });
      }

      // Support both 'qty' and 'quantity' field names
      const quantity = Number(item.qty || item.quantity) || 1;
      // Use price from request if provided, otherwise use product price
      const price = Number(item.price) || product.price;
      
      // Check stock availability
      const availableStock = product.countInStock || product.stock || 0;
      if (quantity > availableStock) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${product.name}. Available: ${availableStock}` 
        });
      }

      totalAmount += price * quantity;

      orderItems.push({
        product: product._id,
        quantity,
        price,
      });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
    });

    // Deduct stock for each item
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { 
          stock: -item.quantity,
          countInStock: -item.quantity 
        }
      });
    }

    // Populate product details for response
    await order.populate('items.product');

    return res.status(201).json({ order });
  } catch (err) {
    console.error('Create order error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function listMyOrders(req, res) {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.product')
      .sort({ createdAt: -1 });

    // Transform orders to match frontend expectations
    const transformedOrders = orders.map(order => ({
      _id: order._id,
      createdAt: order.createdAt,
      totalPrice: order.totalAmount,
      status: order.status,
      orderItems: order.items.map(item => {
        // Handle case where product might have been deleted
        if (!item.product) {
          return {
            product: 'deleted',
            name: 'Product Unavailable',
            image: null,
            price: item.price,
            qty: item.quantity,
            countInStock: 0
          };
        }
        return {
          product: item.product._id,
          name: item.product.name,
          image: item.product.imageUrl,
          price: item.price,
          qty: item.quantity,
          countInStock: item.product.stock || item.product.countInStock || 0
        };
      })
    }));

    return res.json(transformedOrders);
  } catch (err) {
    console.error('List orders error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function deleteOrder(req, res) {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Ensure user owns the order (or is admin)
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await order.deleteOne();
    res.json({ message: 'Order removed' });
  } catch (err) {
    console.error('Delete order error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function listAllOrders(req, res) {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email')
      .populate('items.product')
      .sort({ createdAt: -1 });

    const transformedOrders = orders.map(order => ({
      _id: order._id,
      createdAt: order.createdAt,
      totalPrice: order.totalAmount,
      status: order.status,
      user: order.user,
      orderItems: order.items.map(item => {
        if (!item.product) {
          return {
            product: 'deleted',
            name: 'Product Unavailable',
            image: null,
            price: item.price,
            qty: item.quantity,
          };
        }
        return {
          product: item.product._id,
          name: item.product.name,
          image: item.product.imageUrl,
          price: item.price,
          qty: item.quantity,
        };
      })
    }));

    return res.json(transformedOrders);
  } catch (err) {
    console.error('List all orders error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  createOrder,
  listMyOrders,
  deleteOrder,
  listAllOrders,
};


