const client = require("../config/db");

const getProfilAdmin = async (id_admin) => {
    try {
        const result = await client.query(
            `SELECT id_admin, nom FROM administrateur WHERE id_admin = $1`,
            [id_admin]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const authenAdmin = async (id_admin) => {
    try {
        const result = await client.query(
            `SELECT id_admin, mot_de_passe FROM administrateur WHERE id_admin = $1`,
            [id_admin]
        );
        return result.rows;
    } catch (error) {
        console.error("Erreur lors de l'authentification admin:", error);
        throw error;
    }
};

const getDemandes = async () => {
    const result = await client.query(`
        SELECT
            id_eleve, nom, prenom, email, num_tel,
            date_inscription, groupe_s, type_permis,
            num_carte, qst_maladie, qst_prothese,
            code_externe, creneau_externe,
            photo, carte_identite, certificat_medical,
            acte_naissance, fiche_residence, signature
        FROM eleve
        WHERE statut = 'en_attente'
        ORDER BY date_inscription ASC
    `);
    return result.rows;
};

const refuserInscription = async (id_eleve) => {
    try {
        const result = await client.query(
            `UPDATE eleve SET statut = 'refuse' WHERE id_eleve = $1 RETURNING *`,
            [id_eleve]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const validerInscription = async (id_eleve) => {
    try {
        const result = await client.query(
            `UPDATE eleve SET statut = 'valide'
             WHERE statut = 'en_attente' AND id_eleve = $1
             RETURNING id_eleve, nom, prenom, email`,
            [id_eleve]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

// Retourne la voiture actuellement affectée au moniteur (ou null)
const getVoitureMoniteur = async (id_moniteur) => {
    const result = await client.query(
        `SELECT id_voiture, modele, immatriculation
         FROM voiture WHERE id_moniteur = $1 LIMIT 1`,
        [id_moniteur]
    );
    return result.rows[0] || null;
};

// Retourne le statut d'une voiture + nom du moniteur si affectée
const getStatutVoiture = async (id_voiture) => {
    const result = await client.query(
        `SELECT v.id_voiture, v.statut, v.modele,
                m.nom AS nom_moniteur
         FROM voiture v
         LEFT JOIN moniteur m ON m.id_moniteur = v.id_moniteur
         WHERE v.id_voiture = $1`,
        [id_voiture]
    );
    return result.rows[0] || null;
};

const affecterVoiture = async (id_moniteur, id_voiture) => {
    try {
        const result = await client.query(
            `UPDATE voiture
             SET id_moniteur = $1, statut = 'affecte'
             WHERE id_voiture = $2 AND statut = 'non_affecte'
             RETURNING *`,
            [id_moniteur, id_voiture]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const ajouterMoniteur = async (
    id_moniteur, nom, num_permis, email,
    mot_de_passe, id_admin, prenom, num_tel
) => {
    try {
        const result = await client.query(
            `INSERT INTO moniteur (
                id_moniteur, nom, num_permis, email,
                mot_de_passe, id_admin, prenom, num_tel
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
            [id_moniteur, nom, num_permis, email,
             mot_de_passe, id_admin, prenom, num_tel]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const recupListeMoniteur = async () => {
    try {
        const result = await client.query(
            `SELECT
                m.id_moniteur,
                m.nom,
                m.prenom,
                m.email,
                v.modele,
                v.immatriculation,
                COALESCE(
                    JSON_AGG(
                        JSON_BUILD_OBJECT('id_eleve', e.id_eleve, 'nom', e.nom, 'prenom', e.prenom)
                    ) FILTER (WHERE e.id_eleve IS NOT NULL),
                    '[]'
                ) AS eleves
             FROM moniteur m
             LEFT JOIN voiture v ON m.id_moniteur = v.id_moniteur
             LEFT JOIN eleve   e ON e.id_moniteur = m.id_moniteur
             GROUP BY m.id_moniteur, m.nom, m.prenom, m.email, v.modele, v.immatriculation`
        );
        return result.rows;
    } catch (error) {
        console.error("Erreur récupération moniteurs :", error);
        throw error;
    }
};

const moniteurVoitureAffectes = async () => {
    try {
        const result = await client.query(
            `SELECT
                m.id_moniteur, m.nom, m.email,
                v.id_voiture, v.modele
             FROM moniteur m
             INNER JOIN voiture v ON m.id_moniteur = v.id_moniteur`
        );
        return result.rows;
    } catch (error) {
        console.error("Erreur récupération :", error);
        throw error;
    }
};

const getListeVoitureNonAffecte = async () => {
    try {
        const result = await client.query(
            `SELECT * FROM voiture WHERE statut = 'non_affecte'`
        );
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const affecterMoniteurEleve = async (idMoniteur, idEleve) => {
    try {
        const result = await client.query(
            `UPDATE eleve
             SET id_moniteur = $1
             WHERE id_eleve = $2
             RETURNING *`,
            [idMoniteur, idEleve]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const insererResultatExamen = async (reussi, id_exam) => {
    try {
        const result = await client.query(
            `INSERT INTO resultat_examen (reussi, id_exam)
             VALUES ($1, $2)
             RETURNING *`,
            [reussi, id_exam]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const ajouterSeance = async (
    date_heure, duree, statut, id_creneau, id_moniteur, id_voiture
) => {
    try {
        const result = await client.query(
            `INSERT INTO seance (
                date_heure, duree, statut, id_creneau, id_moniteur, id_voiture
            ) VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [date_heure, duree, statut, id_creneau, id_moniteur, id_voiture]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const demandeInscriptionEleve = async () => {
    try {
        const result = await client.query(
            `SELECT id_eleve, nom, prenom, email, num_tel, date_inscription, type_permis
             FROM eleve WHERE statut = 'en_attente'
             ORDER BY date_inscription ASC`
        );
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const voirDossierEleve = async (id_eleve) => {
    try {
        const result = await client.query(
            `SELECT nom, prenom, email, num_tel, date_inscription, num_carte,
                    type_permis, qst_maladie, qst_prothese, code_externe, creneau_externe,
                    photo, carte_identite, certificat_medical, acte_naissance,
                    fiche_residence
             FROM eleve WHERE id_eleve = $1`,
            [id_eleve]
        );
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getEleves = async () => {
    try {
        const result = await client.query(
            `SELECT id_eleve, nom, prenom, id_moniteur, statut,
                    acces_cours, acces_creneau, acces_conduite
             FROM eleve`
        );
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getElevesAffectesExam = async () => {
    try {
        const result = await client.query(`
            SELECT e.nom, e.email
            FROM eleve e
            INNER JOIN examen ex ON e.id_eleve = ex.id_eleve
        `);
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const supprimerMoniteur = async (id_moniteur) => {
    try {
        await client.query('BEGIN');

        // Supprimer les notifications liées au moniteur
        const notifIds = await client.query(
            `SELECT id_notification FROM notification_moniteur WHERE id_moniteur = $1`,
            [id_moniteur]
        );
        for (const row of notifIds.rows) {
            await client.query(
                `DELETE FROM notification_moniteur WHERE id_notification = $1`,
                [row.id_notification]
            );
            await client.query(
                `DELETE FROM notification WHERE id_notification = $1`,
                [row.id_notification]
            );
        }
        // Supprimer aussi les notifications envoyées par ce moniteur
        const notifEnvoyees = await client.query(
            `SELECT id_notification FROM notification WHERE id_moniteur = $1`,
            [id_moniteur]
        );
        for (const row of notifEnvoyees.rows) {
            await client.query(
                `DELETE FROM notification_eleve WHERE id_notification = $1`,
                [row.id_notification]
            );
            await client.query(
                `DELETE FROM notification WHERE id_notification = $1`,
                [row.id_notification]
            );
        }

        // Désaffecter la voiture du moniteur
        await client.query(
            `UPDATE voiture SET id_moniteur = NULL, statut = 'non_affecte' WHERE id_moniteur = $1`,
            [id_moniteur]
        );

        // Désaffecter le moniteur des élèves
        await client.query(
            `UPDATE eleve SET id_moniteur = NULL WHERE id_moniteur = $1`,
            [id_moniteur]
        );

        // Supprimer les séances du moniteur
        await client.query(
            `DELETE FROM seance WHERE id_moniteur = $1`,
            [id_moniteur]
        );

        // Supprimer les propositions d'examen du moniteur
        await client.query(
            `DELETE FROM proposition_examen WHERE id_moniteur = $1`,
            [id_moniteur]
        );

        // Supprimer le moniteur
        await client.query(
            `DELETE FROM moniteur WHERE id_moniteur = $1`,
            [id_moniteur]
        );

        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        throw error;
    }
};

const listeVehicule = async () => {
    try {
        const result = await client.query(
            `SELECT v.id_voiture, v.modele, v.immatriculation, v.statut,
                    m.nom, m.prenom
             FROM voiture v
             LEFT JOIN moniteur m ON v.id_moniteur = m.id_moniteur
             ORDER BY v.statut DESC, v.modele`
        );
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const ajouterExamen = async (type_exam, date_examen, lieu) => {
    try {
        const result = await client.query(
            `INSERT INTO examen (type_examen, date_exam, lieu)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [type_exam, date_examen, lieu]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const ajouterVehicule = async (modele, immatriculation) => {
    try {
        const result = await client.query(
            `INSERT INTO voiture (modele, immatriculation, statut)
             VALUES ($1, $2, 'non_affecte')
             RETURNING *`,
            [modele, immatriculation]
        );
        return result.rows[0];
    } catch (error) { console.error(error); throw error; }
};

const supprimerVehicule = async (id_voiture) => {
    try {
        const result = await client.query(
            `DELETE FROM voiture WHERE id_voiture = $1 RETURNING *`,
            [id_voiture]
        );
        return result.rows[0];
    } catch (error) { console.error(error); throw error; }
};

const desaffecterVehicule = async (id_voiture) => {
    try {
        const result = await client.query(
            `UPDATE voiture SET id_moniteur = NULL, statut = 'non_affecte'
             WHERE id_voiture = $1 RETURNING *`,
            [id_voiture]
        );
        return result.rows[0];
    } catch (error) { console.error(error); throw error; }
};

const supprimerExamen = async (id_examen) => {
    try {
        // Supprimer les résultats liés d'abord
        await client.query(`DELETE FROM resultat_examen WHERE id_exam = $1`, [id_examen]);
        const result = await client.query(
            `DELETE FROM examen WHERE id_examen = $1 RETURNING *`, [id_examen]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getExamensProchains = async () => {
    try {
        const result = await client.query(
            `SELECT id_examen, type_examen, date_exam, lieu
             FROM examen
             WHERE date_exam > NOW()
             ORDER BY date_exam ASC`
        );
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const saveNotificationAdminEleve = async (le_message, date_envoi, id_admin, id_eleve) => {
    try {
        const result = await client.query(
            `INSERT INTO notification (le_message, id_admin)
             VALUES ($1, $2)
             RETURNING *`,
            [le_message, id_admin]
        );
        const notif = result.rows[0];

        await client.query(
            `INSERT INTO notification_eleve (id_notification, id_eleve)
             VALUES ($1, $2)`,
            [notif.id_notification, id_eleve]
        );

        return notif;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const saveNotificationAdminMoniteur = async (le_message, date_envoi, id_admin, id_moniteur) => {
    try {
        const result = await client.query(
            `INSERT INTO notification (le_message, id_admin)
             VALUES ($1, $2)
             RETURNING *`,
            [le_message, id_admin]
        );
        const notif = result.rows[0];

        await client.query(
            `INSERT INTO notification_moniteur (id_notification, id_moniteur)
             VALUES ($1, $2)`,
            [notif.id_notification, id_moniteur]
        );

        return notif;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const saveNotificationAdminMoniteurEleve = async (
    le_message, id_admin, id_moniteur, id_eleve
) => {
    try {
        const result = await client.query(
            `INSERT INTO notification (le_message, id_admin)
             VALUES ($1, $2)
             RETURNING *`,
            [le_message, id_admin]
        );
        const notif = result.rows[0];

        if (id_moniteur) {
            await client.query(
                `INSERT INTO notification_moniteur (id_notification, id_moniteur) VALUES ($1, $2)`,
                [notif.id_notification, id_moniteur]
            );
        }
        if (id_eleve) {
            await client.query(
                `INSERT INTO notification_eleve (id_notification, id_eleve) VALUES ($1, $2)`,
                [notif.id_notification, id_eleve]
            );
        }

        return notif;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const ajouterCreneau = async (date_heure, dispo, id_admin, type_creneau, capacite) => {
    try {
        const result = await client.query(
            `INSERT INTO creneau (date_heure, disponible, id_admin, type, capacite)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [date_heure, dispo, id_admin, type_creneau, capacite]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getExamensPlacesLibres = async () => {
    try {
        const result = await client.query(
            `SELECT id_examen, type_examen, date_exam, lieu
             FROM examen
             WHERE id_eleve IS NULL AND date_exam > NOW()
             ORDER BY date_exam ASC`
        );
        return result.rows;
    } catch (error) { console.error(error); throw error; }
};

const refuserProposition = async (id_proposition) => {
    try {
        const result = await client.query(
            `UPDATE proposition_examen SET statut = 'refuse' WHERE id = $1 RETURNING *`,
            [id_proposition]
        );
        return result.rows[0];
    } catch (error) { console.error(error); throw error; }
};

const getPropositionsExamen = async () => {
    try {
        const result = await client.query(`
            SELECT
                pe.id,
                pe.id_eleve,
                pe.type_examen,
                pe.id_moniteur,
                pe.date_proposition,
                pe.statut,
                e.nom        AS nom_eleve,
                e.prenom     AS prenom_eleve,
                m.nom        AS nom_moniteur,
                m.prenom     AS prenom_moniteur
            FROM proposition_examen pe
            JOIN eleve    e ON pe.id_eleve    = e.id_eleve
            JOIN moniteur m ON pe.id_moniteur = m.id_moniteur
            WHERE pe.statut = 'en_attente'
            ORDER BY pe.date_proposition DESC
        `);
        return result.rows;
    } catch (error) { console.error(error); throw error; }
};

const affecterEleveAExamen = async (id_proposition, id_examen, id_eleve) => {
    try {
        await client.query('BEGIN');

        // Marquer la proposition comme traitée
        await client.query(
            `UPDATE proposition_examen SET statut = 'affecte' WHERE id = $1`,
            [id_proposition]
        );

        // Vérifier les places disponibles
        const places = await client.query(
            `SELECT COUNT(*) AS nb FROM examen WHERE id_examen = $1`,
            [id_examen]
        );

        // Affecter l'élève à l'examen
        await client.query(
            `UPDATE examen SET id_eleve = $1 WHERE id_examen = $2`,
            [id_eleve, id_examen]
        );

        await client.query('COMMIT');
        return { success: true };
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error); throw error;
    }
};

const getExamensAvecCandidats = async () => {
    try {
        const result = await client.query(`
            SELECT
                ex.id_examen,
                ex.type_examen,
                ex.date_exam,
                ex.lieu,
                e.id_eleve,
                e.nom,
                e.prenom,
                re.reussi,
                re.id_res_exam
            FROM examen ex
            JOIN eleve e ON ex.id_eleve = e.id_eleve
            LEFT JOIN resultat_examen re ON re.id_exam = ex.id_examen
            ORDER BY ex.date_exam DESC, ex.type_examen
        `);
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getDerniersPaiements = async () => {
    try {
        const result = await client.query(`
            SELECT
                e.nom,
                e.prenom,
                p.montant,
                p.type_p,
                p.num_tranche,
                p.date_p,
                p.statut::text AS statut
            FROM paiement p
            JOIN eleve e ON p.id_eleve = e.id_eleve
            ORDER BY p.date_p DESC
            LIMIT 10
        `);
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getActiviteRecente = async () => {
    try {
        const result = await client.query(`
            (SELECT
                e.nom || ' ' || COALESCE(e.prenom,'') AS eleve,
                'Inscription demande' AS action,
                e.date_inscription AS date,
                e.statut::text AS statut
             FROM eleve e
             ORDER BY e.date_inscription DESC
             LIMIT 5)
            UNION ALL
            (SELECT
                e.nom || ' ' || COALESCE(e.prenom,'') AS eleve,
                'Paiement — ' || p.montant || ' DA' AS action,
                p.date_p AS date,
                p.statut::text AS statut
             FROM paiement p
             JOIN eleve e ON p.id_eleve = e.id_eleve
             ORDER BY p.date_p DESC
             LIMIT 5)
            ORDER BY date DESC
            LIMIT 8
        `);
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getNotificationsAdmin = async () => {
    try {
        const result = await client.query(`
            SELECT DISTINCT
                n.id_notification,
                n.le_message,
                n.date_envoi,
                e.nom    AS nom_eleve,    e.prenom  AS prenom_eleve,
                m.nom    AS nom_moniteur, m.prenom  AS prenom_moniteur
            FROM notification n
            LEFT JOIN notification_eleve   ne ON n.id_notification = ne.id_notification
            LEFT JOIN notification_moniteur nm ON n.id_notification = nm.id_notification
            LEFT JOIN eleve    e ON ne.id_eleve    = e.id_eleve
            LEFT JOIN moniteur m ON nm.id_moniteur = m.id_moniteur
            WHERE n.id_admin IS NOT NULL
            ORDER BY n.date_envoi DESC
            LIMIT 10
        `);
        return result.rows;
    } catch (error) { console.error(error); throw error; }
};

const supprimerCreneau = async (id_creneau) => {
    try {
        // Supprimer d'abord les réservations liées
        await client.query(
            `DELETE FROM choisir_creneau WHERE id_creneau = $1`, [id_creneau]
        );
        // Supprimer le créneau
        const result = await client.query(
            `DELETE FROM creneau WHERE id_creneau = $1 RETURNING *`, [id_creneau]
        );
        return result.rows[0];
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const afficherPlanning = async () => {
    try {
        const result = await client.query(
            `SELECT
                c.id_creneau,
                c.date_heure,
                c.type       AS statut,
                c.capacite,
                c.disponible,
                e.nom        AS nom_eleve,
                e.prenom     AS prenom_eleve,
                m.nom        AS nom_moniteur,
                m.prenom     AS prenom_moniteur
             FROM creneau c
             LEFT JOIN choisir_creneau cc ON c.id_creneau   = cc.id_creneau
             LEFT JOIN eleve    e         ON cc.id_eleve     = e.id_eleve
             LEFT JOIN moniteur m         ON e.id_moniteur   = m.id_moniteur
             ORDER BY c.date_heure ASC`
        );
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

module.exports = {
    getNotificationsAdmin,
    ajouterVehicule,
    supprimerVehicule,
    desaffecterVehicule,
    getVoitureMoniteur,
    getStatutVoiture,
    supprimerExamen,
    getExamensAvecCandidats,
    getDerniersPaiements,
    getActiviteRecente,
    supprimerCreneau,
    authenAdmin,
    getDemandes,
    refuserInscription,
    validerInscription,
    affecterVoiture,
    ajouterMoniteur,
    recupListeMoniteur,
    moniteurVoitureAffectes,
    getListeVoitureNonAffecte,
    affecterMoniteurEleve,
    insererResultatExamen,
    ajouterSeance,
    demandeInscriptionEleve,
    voirDossierEleve,
    getEleves,
    getElevesAffectesExam,
    supprimerMoniteur,
    listeVehicule,
    ajouterExamen,
    getExamensProchains,
    saveNotificationAdminEleve,
    saveNotificationAdminMoniteur,
    saveNotificationAdminMoniteurEleve,
    ajouterCreneau,
    afficherPlanning,
    getPropositionsExamen,
    affecterEleveAExamen,
    refuserProposition,
    getExamensPlacesLibres,
    getProfilAdmin
};
