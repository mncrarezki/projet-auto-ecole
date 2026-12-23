const { getQuestions, verifierReponses } = require('../models/quizM');


const obtenirQuestions = async (req, res) => {
    try {

        const questions = await getQuestions();

        if (questions.length === 0) {
            return res.status(404).json({
                message : 'Aucune question disponible'
            });
        }

        res.status(200).json({
            message   : 'Questions récupérées avec succès',
            total     : questions.length,
            questions
        });

    } catch (error) {
        res.status(500).json({
            message : 'Erreur lors de la récupération des questions',
            error   : error.message
        });
    }
};

const soumettreReponses = async (req, res) => {
    try {

        const { reponses } = req.body;

        // Vérifier que les réponses sont bien fournies
        if (!reponses || reponses.length === 0) {
            return res.status(400).json({
                message : 'Aucune réponse fournie'
            });
        }

        // Vérifier que chaque réponse a un id_quiz et une réponse
        for (const rep of reponses) {
            if (!rep.id_quiz || !rep.reponse) {
                return res.status(400).json({
                    message : 'Chaque réponse doit avoir un id_quiz et une reponse'
                });
            }
        }

        const resultat = await verifierReponses(reponses);

        res.status(200).json({
            message     : 'Quiz terminé',
            score       : resultat.score,
            total       : resultat.total,
            pourcentage : Math.round((resultat.score / resultat.total) * 100),
            corrections : resultat.corrections
            // Rien sauvegardé en BDD ✅
        });

    } catch (error) {
        res.status(500).json({
            message : 'Erreur lors de la vérification des réponses',
            error   : error.message
        });
    }
};

module.exports = { obtenirQuestions, soumettreReponses };