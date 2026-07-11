const express = require('express');
const router = express.Router();

router.get('/', (req, res, next) => {
  res.status(501).json({ message: 'Get streak statistics not implemented yet' });
});

router.post('/freeze', (req, res, next) => {
  res.status(501).json({ message: 'Activate streak freeze not implemented yet' });
});

module.exports = router;
