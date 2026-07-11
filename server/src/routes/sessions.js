const express = require('express');
const router = express.Router();

router.get('/', (req, res, next) => {
  res.status(501).json({ message: 'Get sessions history not implemented yet' });
});

router.post('/', (req, res, next) => {
  res.status(501).json({ message: 'Log study session not implemented yet' });
});

module.exports = router;
