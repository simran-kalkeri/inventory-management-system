const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Purchase = require('../models/Purchase');
const { authenticate, authorizeAdmin, authorizeUser } = require('../middleware/auth');

// Helper function to calculate stock status
const getStockStatus = (quantity) => {
    if (quantity === 0) return 'Out of Stock';
    if (quantity < 10) return 'Low Stock';
    return 'In Stock';
};

// GET /products - Retrieve all products
router.get('/products', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });

        // If user is authenticated and is a regular user, hide exact quantities
        if (req.cookies.token) {
            const jwt = require('jsonwebtoken');
            const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
            try {
                const decoded = jwt.verify(req.cookies.token, JWT_SECRET);
                const User = require('../models/User');
                const user = await User.findById(decoded.id);

                if (user && user.role === 'user') {
                    // Return products with stock status instead of exact quantity
                    const userProducts = products.map(product => ({
                        _id: product._id,
                        name: product.name,
                        category: product.category,
                        price: product.price,
                        stockStatus: getStockStatus(product.quantity),
                        createdAt: product.createdAt,
                        updatedAt: product.updatedAt
                    }));
                    return res.json({
                        success: true,
                        count: userProducts.length,
                        data: userProducts,
                        role: 'user'
                    });
                }
            } catch (err) {
                // Token invalid or expired, continue to admin view
            }
        }

        // Default: return full product info (admin or unauthenticated)
        res.json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: error.message
        });
    }
});

// POST /product/add - Add a new product (ADMIN ONLY)
router.post('/product/add', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const { name, category, price, quantity } = req.body;

        // Validation
        if (!name || !category || price === undefined || quantity === undefined) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required: name, category, price, quantity'
            });
        }

        if (price < 0) {
            return res.status(400).json({
                success: false,
                message: 'Price cannot be negative'
            });
        }

        if (quantity < 0) {
            return res.status(400).json({
                success: false,
                message: 'Quantity cannot be negative'
            });
        }

        const product = new Product({
            name,
            category,
            price,
            quantity
        });

        await product.save();

        res.status(201).json({
            success: true,
            message: 'Product added successfully',
            data: product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding product',
            error: error.message
        });
    }
});

// PUT /product/:id - Update product (ADMIN ONLY)
router.put('/product/:id', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, category, price, quantity } = req.body;

        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (category !== undefined) updateData.category = category;
        if (price !== undefined) updateData.price = price;
        if (quantity !== undefined) updateData.quantity = quantity;

        // Validation for numeric fields if provided
        if (price !== undefined && price < 0) {
            return res.status(400).json({
                success: false,
                message: 'Price cannot be negative'
            });
        }

        if (quantity !== undefined && quantity < 0) {
            return res.status(400).json({
                success: false,
                message: 'Quantity cannot be negative'
            });
        }

        const product = await Product.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating product',
            error: error.message
        });
    }
});

// DELETE /product/:id - Delete a product (ADMIN ONLY)
router.delete('/product/:id', authenticate, authorizeAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findByIdAndDelete(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product deleted successfully',
            data: product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting product',
            error: error.message
        });
    }
});

// POST /product/purchase - Purchase a product (USER ONLY)
router.post('/product/purchase', authenticate, authorizeUser, async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        // Validation
        if (!productId || !quantity) {
            return res.status(400).json({
                success: false,
                message: 'Product ID and quantity are required'
            });
        }

        if (quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be greater than 0'
            });
        }

        // Find product
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check if enough stock
        if (product.quantity < quantity) {
            return res.status(400).json({
                success: false,
                message: `Insufficient stock. Only ${product.quantity} items available.`,
                availableStock: product.quantity
            });
        }

        // Check if product is out of stock
        if (product.quantity === 0) {
            return res.status(400).json({
                success: false,
                message: 'Product is out of stock'
            });
        }

        // Reduce quantity
        product.quantity -= quantity;
        await product.save();

        // Create purchase record
        const totalPrice = product.price * quantity;
        const purchase = new Purchase({
            user: req.user._id,
            items: [{
                productId: product._id,
                productName: product.name,
                price: product.price,
                quantity: quantity,
                subtotal: totalPrice
            }],
            totalAmount: totalPrice
        });
        await purchase.save();

        res.json({
            success: true,
            message: `Successfully purchased ${quantity} x ${product.name}`,
            data: {
                productName: product.name,
                quantityPurchased: quantity,
                totalPrice: totalPrice,
                stockStatus: getStockStatus(product.quantity),
                purchaseId: purchase._id
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error processing purchase',
            error: error.message
        });
    }
});

// GET /purchases - Get user's purchase history (USER ONLY)
router.get('/purchases', authenticate, authorizeUser, async (req, res) => {
    try {
        const purchases = await Purchase.find({ user: req.user._id })
            .sort({ purchaseDate: -1 });

        // Calculate grand total
        const grandTotal = purchases.reduce((total, purchase) => total + purchase.totalAmount, 0);

        res.json({
            success: true,
            count: purchases.length,
            data: purchases,
            grandTotal: grandTotal
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching purchase history',
            error: error.message
        });
    }
});

module.exports = router;
