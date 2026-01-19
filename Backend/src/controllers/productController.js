const Product = require('../models/Product');

async function createProduct(req, res) {
  try {
    const data = req.body;

    if (req.file) {
      data.imageUrl = `/uploads/${req.file.filename}`;
    }

    const product = await Product.create(data);
    return res.status(201).json({ product });
  } catch (err) {
    console.error('Create product error:', err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
}

async function listProducts(req, res) {
  try {
    const { search, category } = req.query;
    const filter = { isActive: true };

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    if (category) {
      filter.category = category;
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    // Transform products to include countInStock for frontend compatibility
    const transformedProducts = products.map(p => ({
      ...p.toObject(),
      countInStock: p.countInStock || p.stock || 0
    }));
    return res.json(transformedProducts);
  } catch (err) {
    console.error('List products error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function getProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found' });
    }
    // Transform product to include countInStock for frontend compatibility
    const transformedProduct = {
      ...product.toObject(),
      countInStock: product.countInStock || product.stock || 0
    };
    return res.json(transformedProduct);
  } catch (err) {
    console.error('Get product error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function updateProduct(req, res) {
  try {
    const data = req.body;

    if (req.file) {
      data.imageUrl = `/uploads/${req.file.filename}`;
    }

    const product = await Product.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json({ product });
  } catch (err) {
    console.error('Update product error:', err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
}

async function deleteProduct(req, res) {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json({ message: 'Product deleted', product });
  } catch (err) {
    console.error('Delete product error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  createProduct,
  listProducts,
  getProduct,
  updateProduct,
  deleteProduct,
};


