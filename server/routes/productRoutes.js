import express from 'express';
import Product from '../models/Product.js';
import { initialProducts } from '../data/seedData.js';
import { isDBReady } from '../config/db.js';

const router = express.Router();

// In-memory fallback storage when MongoDB is not connected (starts empty - no dummy items)
let memoryProducts = [];

/**
 * @route   GET /api/products
 * @desc    Get all rose products (with optional category & search filter)
 */
router.get('/', async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice } = req.query;

    if (isDBReady()) {
      let query = {};

      if (category && category !== 'all') {
        query.category = category;
      }

      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tagline: { $regex: search, $options: 'i' } },
        ];
      }

      if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
      }

      const products = await Product.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, count: products.length, data: products, source: 'mongodb' });
    } else {
      // Use in-memory fallback
      let filtered = [...memoryProducts];

      if (category && category !== 'all') {
        filtered = filtered.filter((p) => p.category === category);
      }

      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.name.toLowerCase().includes(s) ||
            p.description.toLowerCase().includes(s) ||
            (p.tagline && p.tagline.toLowerCase().includes(s))
        );
      }

      return res.json({ success: true, count: filtered.length, data: filtered, source: 'memory_cache' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/products/:id
 * @desc    Get single product by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isDBReady()) {
      const product = await Product.findById(id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }
      return res.json({ success: true, data: product });
    } else {
      const found = memoryProducts.find((p) => p._id === id || p.id === id);
      if (!found) {
        return res.status(404).json({ success: false, message: 'Product not found in cache.' });
      }
      return res.json({ success: true, data: found });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/products
 * @desc    Add new rose product (Admin)
 */
router.post('/', async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      wholesalePrice,
      minWholesaleQty,
      stock,
      unit,
      image,
      description,
      tagline,
      badge,
      stemsCount,
      stemLengths,
      harvestTime,
    } = req.body;

    if (!name || !price || !image || !description) {
      return res.status(400).json({
        success: false,
        message: 'Name, price, image, and description are required.',
      });
    }

    const newProductData = {
      name,
      category: category || 'bouquets',
      price: Number(price),
      wholesalePrice: Number(wholesalePrice || Math.round(price * 0.65)),
      minWholesaleQty: Number(minWholesaleQty || 100),
      stock: Number(stock !== undefined ? stock : 500),
      unit: unit || 'stems',
      image,
      description,
      tagline: tagline || '',
      badge: badge || 'Farm Fresh',
      stemsCount: Number(stemsCount || 20),
      stemLengths: stemLengths || ['50cm', '60cm Royal'],
      harvestTime: harvestTime || '5:00 AM Dawn Harvest',
    };

    if (isDBReady()) {
      const product = await Product.create(newProductData);
      return res.status(201).json({ success: true, message: 'Product created successfully!', data: product });
    } else {
      const created = {
        ...newProductData,
        _id: `mem_prod_${Date.now()}`,
        id: `mem_prod_${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      memoryProducts.unshift(created);
      return res.status(201).json({ success: true, message: 'Product added to in-memory store!', data: created });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/products/:id
 * @desc    Update rose product (stock, prices, details)
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.wholesalePrice !== undefined) updates.wholesalePrice = Number(updates.wholesalePrice);
    if (updates.stock !== undefined) updates.stock = Number(updates.stock);
    if (updates.minWholesaleQty !== undefined) updates.minWholesaleQty = Number(updates.minWholesaleQty);

    if (isDBReady()) {
      const updatedProduct = await Product.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      });

      if (!updatedProduct) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }

      return res.json({
        success: true,
        message: 'Product updated successfully!',
        data: updatedProduct,
      });
    } else {
      const idx = memoryProducts.findIndex((p) => p._id === id || p.id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Product not found in cache.' });
      }

      memoryProducts[idx] = {
        ...memoryProducts[idx],
        ...updates,
        updatedAt: new Date(),
      };

      return res.json({
        success: true,
        message: 'Product updated in memory cache!',
        data: memoryProducts[idx],
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PATCH /api/products/:id/stock
 * @desc    Quick adjust rose stock for morning harvests
 */
router.patch('/:id/stock', async (req, res) => {
  try {
    const { id } = req.params;
    const { stock, delta } = req.body;

    if (isDBReady()) {
      let product = await Product.findById(id);
      if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

      if (stock !== undefined) {
        product.stock = Math.max(0, Number(stock));
      } else if (delta !== undefined) {
        product.stock = Math.max(0, product.stock + Number(delta));
      }

      await product.save();
      return res.json({ success: true, message: 'Stock updated!', stock: product.stock, data: product });
    } else {
      const p = memoryProducts.find((item) => item._id === id || item.id === id);
      if (!p) return res.status(404).json({ success: false, message: 'Product not found.' });

      if (stock !== undefined) {
        p.stock = Math.max(0, Number(stock));
      } else if (delta !== undefined) {
        p.stock = Math.max(0, p.stock + Number(delta));
      }

      return res.json({ success: true, message: 'Stock updated in cache!', stock: p.stock, data: p });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete product (Admin)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isDBReady()) {
      const deleted = await Product.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }
      return res.json({ success: true, message: 'Product deleted successfully.' });
    } else {
      const initialLen = memoryProducts.length;
      memoryProducts = memoryProducts.filter((p) => p._id !== id && p.id !== id);
      if (memoryProducts.length === initialLen) {
        return res.status(404).json({ success: false, message: 'Product not found in cache.' });
      }
      return res.json({ success: true, message: 'Product removed from cache.' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
