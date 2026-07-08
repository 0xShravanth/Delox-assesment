const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Added: in-memory cache invalidated on file change via fs.watch
let statsCache = null;

fs.watch(DATA_PATH, () => {
  statsCache = null;
});

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    // Fix - return cached result if available avoids recalculating on every request
    if (statsCache) {
      return res.json(statsCache);
    }

    // Fix - replaced callback  fs.readFile with async fs.promises.readFile
    const raw = await fs.promises.readFile(DATA_PATH, 'utf8');
    const items = JSON.parse(raw);

    // Intentional heavy CPU calculation
    statsCache = {
      total: items.length,
      averagePrice: items.reduce((acc, cur) => acc + cur.price, 0) / items.length,
    };

    res.json(statsCache);
  } catch (err) {
    next(err);
  }
});

module.exports = router;