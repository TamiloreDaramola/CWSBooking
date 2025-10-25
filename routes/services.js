const express = require('express');
const router = express.Router();
const Service = require('../models/Service');


router.get('/', async (req, res) => {
  try {
    const services = await Service.findAll({ order: [['id', 'ASC']] });
    res.json(services);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});


router.post('/', async (req, res) => {
  try {
    const { name, durationMinutes, price } = req.body;
    const service = await Service.create({ name, durationMinutes, price });
    res.status(201).json(service);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create service' });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    const result = await Service.destroy({
      where: { id: req.params.id }
    });
    if (result === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.status(204).send(); 
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete service' });
  }
});

module.exports = router;