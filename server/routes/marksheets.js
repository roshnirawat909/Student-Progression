const express = require('express');
const router = express.Router();
const marksheetController = require('../controllers/marksheetController');
const { predictNextSemester, predictTarget } = require('../controllers/predictionController');

router.post('/parse', marksheetController.parseMarksheet);
router.post('/extract', marksheetController.extractMarksheet);

router.post('/predict/next', predictNextSemester);
router.post('/predict/target', predictTarget);

module.exports = router;

