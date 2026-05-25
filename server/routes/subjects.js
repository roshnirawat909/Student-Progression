const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');
const auth = require('../middleware/auth');

router.get('/:semesterId', auth, subjectController.getSubjects);
router.post('/', auth, subjectController.createSubject);
router.put('/:id', auth, subjectController.updateSubject);
router.delete('/:id', auth, subjectController.deleteSubject);

module.exports = router;
