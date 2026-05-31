// 'use strict';
// const { Router }       = require('express');
// const { generatekhqr } = require('../routes/generatekhqr');
// const { checkpayment } = require('../utils/checkpayment');

// const router = Router();

// router.post('/orders/:id/generate_khqr', generatekhqr);
// router.post('/orders/:id/check_payment', checkpayment);

// module.exports = router;
'use strict';
const { Router }       = require('express');
const { generatekhqr } = require('./generatekhqr.js');
const { checkpayment } = require('../utils/checkpayment.js');

const router = Router();

// ⚠️ បណ្តោះអាសន្ន — គ្មាន authenticate ដើម្បី test
router.post('/orders/:id/generate_khqr', generatekhqr);
router.post('/orders/:id/check_payment', checkpayment);

module.exports = router;