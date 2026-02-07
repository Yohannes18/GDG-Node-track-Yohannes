const Cart = require('../models/Cart');
const Product = require('../models/Product');

// GET /cart
exports.getCart = async (req, res, next) => {
    try {
        let cart = await Cart.findOne().populate('items.product');

        if (!cart) {
            cart = await Cart.create({ items: [] });
        }

        res.status(200).json(cart);
    } catch (error) {
        next(error);
    }
};

// POST /cart
exports.addToCart = async (req, res, next) => {
    try {
        const { productId, quantity } = req.body;

        if (!productId || !quantity) {
            return res.status(400).json({ message: 'productId and quantity are required' });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (quantity > product.stock) {
            return res.status(400).json({ message: 'Not enough stock available' });
        }

        let cart = await Cart.findOne();
        if (!cart) {
            cart = await Cart.create({ items: [] });
        }

        const itemIndex = cart.items.findIndex(
            item => item.product.toString() === productId
        );

        if (itemIndex > -1) {
            const newQuantity = cart.items[itemIndex].quantity + quantity;
            if (newQuantity > product.stock) {
                return res.status(400).json({ message: 'Exceeds available stock' });
            }
            cart.items[itemIndex].quantity = newQuantity;
        } else {
            cart.items.push({ product: productId, quantity });
        }

        await cart.save();
        res.status(200).json(cart);
    } catch (error) {
        next(error);
    }
};

// PUT /cart
exports.updateCartItem = async (req, res, next) => {
    try {
        const { productId, quantity } = req.body;

        if (!productId || quantity == null) {
            return res.status(400).json({ message: 'productId and quantity are required' });
        }

        if (quantity < 1) {
            return res.status(400).json({ message: 'Quantity must be at least 1' });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (quantity > product.stock) {
            return res.status(400).json({ message: 'Not enough stock available' });
        }

        const cart = await Cart.findOne();
        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const item = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!item) {
            return res.status(404).json({ message: 'Item not in cart' });
        }

        item.quantity = quantity;
        await cart.save();

        res.status(200).json(cart);
    } catch (error) {
        next(error);
    }
};

// DELETE /cart/:productId
exports.removeCartItem = async (req, res, next) => {
    try {
        const { productId } = req.params;

        const cart = await Cart.findOne();
        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        );

        await cart.save();
        res.status(200).json(cart);
    } catch (error) {
        next(error);
    }
};
