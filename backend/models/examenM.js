const client = require("../config/db");




const deleteAffectation = async (
    id_eleve,
    date_exam
) => {

    try {

        const result = await client.query(
            `
            DELETE FROM examen
            WHERE id_eleve = $1
            AND date_exam = $2
            RETURNING *
            `,
            [
                id_eleve,
                date_exam
            ]
        );

        return result.rows[0];

    } catch(error) {

        console.log(error);
        throw error;

    }

};
module.exports={deleteAffectation};

