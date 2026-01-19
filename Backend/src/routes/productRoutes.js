const express = require('express');
const {
  createProduct,
  listProducts,
  getProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { auth, requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', listProducts);
router.get('/:id', getProduct);

router.post('/', auth, requireAdmin, upload.single('image'), createProduct);
router.put('/:id', auth, requireAdmin, upload.single('image'), updateProduct);
router.delete('/:id', auth, requireAdmin, deleteProduct);

module.exports = router;


