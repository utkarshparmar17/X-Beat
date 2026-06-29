import express from 'express';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Fetch all products
// @route   GET /API/products
// @access  Public
router.get('/', async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Fetch single product
// @route   GET /API/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Create a product
// @route   POST /API/products
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
    try {
        const product = new Product({
            tag: req.body.tag || '',
            tagline: req.body.tagline || '',
            heroImage: req.body.heroImage || '',
            images: req.body.images || [],
            brand: req.body.brand,
            title: req.body.title,
            info: req.body.info || '',
            category: req.body.category,
            type: req.body.type || '',
            connectivity: req.body.connectivity || '',
            finalPrice: req.body.finalPrice,
            originalPrice: req.body.originalPrice,
            quantity: req.body.quantity || 1,
            ratings: req.body.ratings || 0,
            rateCount: req.body.rateCount || 0,
            path: req.body.path || '',
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Update a product
// @route   PUT /API/products/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            product.tag = req.body.tag || product.tag;
            product.tagline = req.body.tagline || product.tagline;
            product.heroImage = req.body.heroImage || product.heroImage;
            product.images = req.body.images || product.images;
            product.brand = req.body.brand || product.brand;
            product.title = req.body.title || product.title;
            product.info = req.body.info || product.info;
            product.category = req.body.category || product.category;
            product.type = req.body.type || product.type;
            product.connectivity = req.body.connectivity || product.connectivity;
            product.finalPrice = req.body.finalPrice || product.finalPrice;
            product.originalPrice = req.body.originalPrice || product.originalPrice;
            product.quantity = req.body.quantity || product.quantity;
            product.ratings = req.body.ratings || product.ratings;
            product.rateCount = req.body.rateCount || product.rateCount;
            product.path = req.body.path || product.path;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Delete a product
// @route   DELETE /API/products/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await Product.deleteOne({ _id: req.params.id });
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;
