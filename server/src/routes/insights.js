const express = require('express');
const router = express.Router();

router.get('/daily', (req, res, next) => {
  res.status(501).json({ message: 'Get daily reflection insight not implemented yet' });
});

router.get('/weekly', (req, res, next) => {
  res.status(501).json({ message: 'Get weekly reports list not implemented yet' });
});

router.get('/weekly/:id', (req, res, next) => {
  res.status(501).json({ message: 'Get weekly report detail not implemented yet' });
});

module.exports = router;
