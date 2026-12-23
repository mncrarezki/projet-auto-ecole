const client = require("../config/db");

const authMoniteur = async (id_moniteur) => {
    try {
        const result = await client.query(
            `SELECT id_moniteur, mot_de_passe FROM moniteur WHERE id_moniteur = $1`,
            [id_moniteur]
        );
        return result.rows;
    } catch (error) {
        console.error("Erreur lors de l'authentification moniteur:", error);
        throw error;
    }
};

const getPlanning = async (id_moniteur) => {
    const result = await client.query(`
        -- Créneaux réservés par les élèves du moniteur
        SELECT
            c.type::text  AS type,
            c.date_heure,
            e.nom,
            e.prenom,
            'creneau'     AS source,
            NULL::text    AS lieu
        FROM choisir_creneau cc
        JOIN creneau c ON c.id_creneau = cc.id_creneau
        JOIN eleve   e ON e.id_eleve   = cc.id_eleve
        WHERE e.id_moniteur = $1

        UNION ALL

        -- Examens officiels affectés aux élèves du moniteur
        SELECT
            ex.type_examen::text  AS type,
            (ex.date_exam::date + TIME '09:00:00')::timestamp AS date_heure,
            e.nom,
            e.prenom,
            'examen'              AS source,
            ex.lieu::text         AS lieu
        FROM examen ex
        JOIN eleve  e ON e.id_eleve = ex.id_eleve
        WHERE e.id_moniteur = $1
          AND ex.date_exam >= CURRENT_DATE

        ORDER BY date_heure ASC
    `, [id_moniteur]);
    return result.rows;
};

const getListeEleve = async (id_moniteur) => {
    const result = await client.query(`
        SELECT
            e.id_eleve,
            e.nom,
            e.prenom,
            e.email,
            e.num_tel,
            e.type_permis,
            e.date_inscription,
            e.acces_cours,
            e.acces_creneau,
            e.acces_conduite,
            CASE
                WHEN e.acces_conduite  = TRUE THEN 'conduite'
                WHEN e.acces_creneau   = TRUE THEN 'creneau'
                WHEN e.acces_cours     = TRUE THEN 'code'
                ELSE 'en attente'
            END AS type_en_cours
        FROM eleve e
        WHERE e.id_moniteur = $1
        ORDER BY e.nom ASC
    `, [id_moniteur]);
    return result.rows;
};

const affecterEleveExamen = async (date_exam, type_examen, lieu, id_creneau, id_eleve) => {
    try {
        const result = await client.query(
            `INSERT INTO examen (date_exam, type_examen, lieu, id_creneau, id_eleve)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [date_exam, type_examen, lieu, id_creneau, id_eleve]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getVoiture = async (id_moniteur) => {
    try {
        const result = await client.query(
            `SELECT immatriculation, modele FROM voiture WHERE id_moniteur = $1`,
            [id_moniteur]
        );
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const afficherNotifMoniteur = async (id_moniteur) => {
    try {
        const result = await client.query(
            `SELECT
                n.le_message,
                n.date_envoi,
                COALESCE(a.nom, 'Administration') AS expediteur
             FROM notification n
             JOIN notification_moniteur nm ON n.id_notification = nm.id_notification
             LEFT JOIN administrateur a ON n.id_admin = a.id_admin
             WHERE nm.id_moniteur = $1
             ORDER BY n.date_envoi DESC`,
            [id_moniteur]
        );
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const envoiNotificationMoniteurEleve = async (le_message, id_moniteur) => {
    const result = await client.query(
        `INSERT INTO notification (le_message, id_moniteur)
         VALUES ($1, $2)
         RETURNING *`,
        [le_message, id_moniteur]
    );
    return result.rows[0];
};

const associerNotificationEleve = async (id_notification, id_eleve) => {
    const result = await client.query(
        `INSERT INTO notification_eleve (id_notification, id_eleve)
         VALUES ($1, $2)
         RETURNING *`,
        [id_notification, id_eleve]
    );
    return result.rows[0];
};

const getElevesMoniteur = async (id_moniteur) => {
    const result = await client.query(
        `SELECT id_eleve FROM eleve WHERE id_moniteur = $1`,
        [id_moniteur]
    );
    return result.rows;
};

const modificationInfos = async (
    id_moniteur, nom, prenom, email, num_tel, mot_de_passe
) => {
    let query, params;

    if (mot_de_passe) {
        query = `
            UPDATE moniteur SET
                nom          = COALESCE($2, nom),
                prenom       = COALESCE($3, prenom),
                email        = COALESCE($4, email),
                num_tel      = COALESCE($5, num_tel),
                mot_de_passe = $6
            WHERE id_moniteur = $1
            RETURNING id_moniteur, nom, prenom, email, num_tel
        `;
        params = [id_moniteur, nom, prenom, email, num_tel, mot_de_passe];
    } else {
        query = `
            UPDATE moniteur SET
                nom    = COALESCE($2, nom),
                prenom = COALESCE($3, prenom),
                email  = COALESCE($4, email),
                num_tel = COALESCE($5, num_tel)
            WHERE id_moniteur = $1
            RETURNING id_moniteur, nom, prenom, email, num_tel
        `;
        params = [id_moniteur, nom, prenom, email, num_tel];
    }

    const result = await client.query(query, params);
    return result.rows[0];
};

const getProfil = async (id_moniteur) => {
    const result = await client.query(
        `SELECT nom, prenom, email, num_tel FROM moniteur WHERE id_moniteur = $1`,
        [id_moniteur]
    );
    return result.rows[0];
};

const proposerEleveExamen = async (id_eleve, id_moniteur, type_examen) => {
    const result = await client.query(
        `INSERT INTO proposition_examen (id_eleve, id_moniteur, type_examen, statut)
         VALUES ($1, $2, $3, 'en_attente')
         RETURNING *`,
        [id_eleve, id_moniteur, type_examen]
    );
    return result.rows[0];
};

const getPropositionsMoniteur = async (id_moniteur) => {
    const result = await client.query(
        `SELECT
            pe.id,
            pe.id_eleve,
            pe.type_examen,
            pe.date_proposition,
            pe.statut,
            e.nom    AS nom_eleve,
            e.prenom AS prenom_eleve
         FROM proposition_examen pe
         JOIN eleve e ON pe.id_eleve = e.id_eleve
         WHERE pe.id_moniteur = $1
         ORDER BY pe.date_proposition DESC`,
        [id_moniteur]
    );
    return result.rows;
};

module.exports = {
    authMoniteur,
    getPlanning,
    getListeEleve,
    affecterEleveExamen,
    getVoiture,
    afficherNotifMoniteur,
    envoiNotificationMoniteurEleve,
    associerNotificationEleve,
    getElevesMoniteur,
    modificationInfos,
    getProfil,
    proposerEleveExamen,
    getPropositionsMoniteur
};
