
const saveNotificationMoniteurEleve = async (
    le_message,
    id_admin,
    id_moniteur
) => {

    try {

        const result = await client.query(
            `
INSERT INTO notification(
le_message,
id_admin,
id_moniteur
)
VALUES(
$1,
$2,
$3
)
RETURNING *
`,
            [
                le_message,
                id_admin,
                id_moniteur
            ]
        );

        return result.rows[0];

    }

    catch (error) {

        console.error(error);

        throw error;

    }

};





const associerNotificationEleve = async (
    id_notification,
    id_eleve
) => {

    try {

        const result = await client.query(
            `
INSERT INTO notification_eleve(
id_notification,
id_eleve
)
VALUES(
$1,
$2
)
RETURNING *
`,
            [
                id_notification,
                id_eleve
            ]
        );

        return result.rows[0];

    }

    catch (error) {

        console.error(error);

        throw error;

    }

};








const associerNotificationMoniteur = async (
    id_notification,
    id_moniteur
) => {

    try {

        const result = await client.query(
            `
INSERT INTO notification_moniteur(
id_notification,
id_moniteur
)
VALUES(
$1,
$2
)
RETURNING *
`,
            [
                id_notification,
                id_moniteur
            ]
        );

        return result.rows[0];

    }

    catch (error) {

        console.error(error);

        throw error;

    }

};
module.exports = { saveNotificationAdminEleve, saveNotificationAdminMoniteur, saveNotificationAdminMoniteurEleve, saveNotificationMoniteurEleve, associerNotificationEleve, associerNotificationMoniteur}