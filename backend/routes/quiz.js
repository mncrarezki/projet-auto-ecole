const express = require('express');
const router = express.Router();
const quizController= require('../controllers/quizC');
 

router.get('/questionsQ',  quizController.obtenirQuestions);
router.post('/reponsesQ', quizController.soumettreReponses);
 
module.exports = router;
