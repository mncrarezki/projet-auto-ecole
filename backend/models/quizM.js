const client = require("../config/db");

const getQuestions = async () => {
    const result = await client.query(`
        SELECT
            id_quiz,
            ennonce AS enonce,
            choix1,
            choix2,
            choix3,
            choix4,
            image
        FROM quiz
        ORDER BY RANDOM()
        LIMIT 10
    `);
    return result.rows;
};


const verifierReponses = async (reponses) => {
    let score = 0;
    const corrections = [];

    for (const rep of reponses) {
        const result = await client.query(`
            SELECT
                ennonce AS enonce,
                choix1,
                choix2,
                choix3,
                choix4,
                bonne_reponse,
                image
            FROM quiz
            WHERE id_quiz = $1
        `, [rep.id_quiz]);

        if (result.rows.length === 0) continue;

        const question = result.rows[0];
        const correct  = rep.reponse === question.bonne_reponse;

        if (correct) score++;

        corrections.push({
            id_quiz       : rep.id_quiz,
            enonce        : question.enonce,
            image         : question.image,
            choix1        : question.choix1,
            choix2        : question.choix2,
            choix3        : question.choix3,
            choix4        : question.choix4,
            votre_reponse : rep.reponse,
            bonne_reponse : question.bonne_reponse,
            correct
        });
    }

    return {
        score,
        total      : reponses.length,
        corrections
    };
};

module.exports = { getQuestions, verifierReponses };