const express = require('express');
const router = express.Router();

router.get('/', (req, res, next) => {
  res.status(501).json({ message: 'Get goals not implemented yet' });
});

router.post('/', (req, res, next) => {
  res.status(501).json({ message: 'Create goal not implemented yet' });
});

router.put('/:id', (req, res, next) => {
  res.status(501).json({ message: 'Update goal not implemented yet' });
});

router.delete('/:id', (req, res, next) => {
  res.status(501).json({ message: 'Delete goal not implemented yet' });
});

module.exports = router;
