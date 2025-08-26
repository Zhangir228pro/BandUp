const express = require('express');
const School = require('../models/School');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const school = new School(req.body);
    await school.save();
    res.status(201).json(school);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
