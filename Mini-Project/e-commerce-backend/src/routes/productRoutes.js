const express = require('express');
const router = express.Router();
const productionController = require('../controllers/productController');

router.get('/', productionController.getProducts);
router.get('/:id', productionController.getProductById);
router.post('/', productionController.createProduct);
router.put('/:id', productionController.updateProduct);
router.delete('/:id', productionController.deleteProduct);

module.exports = router;