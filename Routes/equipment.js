const express = require('express');
const Equipment = require('../models/Equipment');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Middleware to verify admin token
const verifyAdmin = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
    req.admin = decoded;
    next();
  } catch (error) {
    res.status(400).json({ message: 'Invalid token.' });
  }
};

// Get all equipment (public route)
router.get('/', async (req, res) => {
  try {
    const equipment = await Equipment.find().sort({ createdAt: -1 });
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add new equipment (admin only)
router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { name, category, description, price, image, condition } = req.body;
    
    const equipment = new Equipment({
      name,
      category,
      description,
      price,
      image,
      condition
    });

    await equipment.save();
    res.status(201).json({
      success: true,
      equipment,
      message: 'Equipment added successfully'
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update equipment (admin only)
router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const equipment = await Equipment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    res.json({
      success: true,
      equipment,
      message: 'Equipment updated successfully'
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete equipment (admin only)
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const equipment = await Equipment.findByIdAndDelete(req.params.id);

    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    res.json({
      success: true,
      message: 'Equipment deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;