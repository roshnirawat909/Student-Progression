const express = require('express');
const router = express.Router();
const semesterController = require('../controllers/semesterController');
const auth = require('../middleware/auth');

router.get('/', auth, semesterController.getSemesters);
router.post('/', auth, semesterController.createSemester);
router.put('/:id', auth, semesterController.updateSemester);
router.delete('/:id', auth, semesterController.deleteSemester);

module.exports = router;
