//importer la connexion postgres
const client = require("../config/db");
//Generation de l'id 
const { generateId } = require('../utils/generateId');

//création de la fonction
//async permet d'attendre la réponse de postgres avant de continuer en utilisant await
const getElevesNonAffectes = async () => {
    try {
        const result = await client.query(
            `
            SELECT eleve.nom, eleve.email
            FROM eleve
            LEFT JOIN examen
            ON eleve.id_eleve = examen.id_eleve
            WHERE examen.id_eleve IS NULL
            `
        );

        return result.rows;

    } catch (error) {
        console.log(error);
    }

};
// Elève

const inscrireEleve = async (eleve) => {

    // Générer un id unique
    let id_eleve;
    let idExiste = true;

    while (idExiste) {
        id_eleve = generateId('ELV');

        const check = await client.query(`
            SELECT id_eleve 
            FROM eleve 
            WHERE id_eleve = $1
        `, [id_eleve]);

        idExiste = check.rows.length > 0;
    }

    const {
        nom,
        prenom,
        email,
        mot_de_passe,
        num_tel,
        groupe_s,
        num_carte,
        code_externe,
        creneau_externe,
        photo,
        carte_identite,
        certificat_medical,
        acte_naissance,
        fiche_residence,
        signature,
        type_permis,
        qst_maladie,
        qst_prothese
    } = eleve;

    const result = await client.query(`
        INSERT INTO eleve (
            id_eleve,
            nom,
            prenom,
            email,
            mot_de_passe,
            statut,
            num_tel,
            groupe_s,
            num_carte,
            code_externe,
            creneau_externe,
            photo,
            carte_identite,
            certificat_medical,
            acte_naissance,
            fiche_residence,
            signature,
            type_permis,
            qst_maladie,
            qst_prothese
        ) VALUES (
            $1,$2,$3,$4,$5,
            'en_attente',
            $6,$7,$8,$9,$10,
            $11,$12,$13,$14,$15,
            $16,$17,$18,$19
        )
        RETURNING *
    `, [
        id_eleve,           // $1
        nom,                // $2
        prenom,             // $3
        email,              // $4
        mot_de_passe,       // $5
        num_tel,            // $6
        groupe_s,           // $7
        num_carte,          // $8
        code_externe,       // $9
        creneau_externe,    // $10
        photo,              // $11
        carte_identite,     // $12
        certificat_medical, // $13
        acte_naissance,     // $14
        fiche_residence,    // $15
        signature,          // $16
        type_permis,        // $17
        qst_maladie,        // $18
        qst_prothese        // $19
    ]);

    return result.rows[0];
};


const authEleve = async (id_eleve) => {
    const result = await client.query(
        `SELECT id_eleve, mot_de_passe
         FROM eleve
         WHERE id_eleve = $1`,
        [id_eleve]
    );
    return result.rows;
};

const reserverCreneau = async (id_eleve, id_creneau, date_reservation) => {

    // ── Toutes les validations AVANT la transaction ──────────────────────────

    // 1. Droits d'accès de l'élève
    const eleveRes = await client.query(`
        SELECT acces_cours, acces_creneau, acces_conduite, code_externe, creneau_externe
        FROM eleve WHERE id_eleve = $1
    `, [id_eleve]);
    const eleve = eleveRes.rows[0];
    if (!eleve) throw new Error('Élève introuvable');

    // 2. Infos du créneau
    const creneauRes = await client.query(`
        SELECT capacite, type, disponible FROM creneau WHERE id_creneau = $1
    `, [id_creneau]);
    if (creneauRes.rows.length === 0) throw new Error('Créneau introuvable');
    const { capacite, type, disponible } = creneauRes.rows[0];
    if (!disponible) throw new Error('Ce créneau n\'est plus disponible');

    // 3. Vérifier les droits de paiement
    if (type === 'code'     && !eleve.acces_cours)
        throw new Error('Accès refusé : payez la 1ère tranche pour réserver des créneaux Code');
    if (type === 'creneau'  && !eleve.acces_creneau)
        throw new Error('Accès refusé : payez la 2ème tranche et réussissez le code pour réserver des créneaux Créneau');
    if (type === 'conduite' && !eleve.acces_conduite)
        throw new Error('Accès refusé : payez la 3ème tranche et réussissez le créneau pour réserver des créneaux Conduite');

    // 4. Vérifier que l'examen n'est pas déjà réussi
    const dejaReussiRes = await client.query(`
        SELECT 1 FROM resultat_examen re
        JOIN examen ex ON ex.id_examen = re.id_exam
        WHERE ex.id_eleve=$1 AND ex.type_examen=$2 AND re.reussi=true LIMIT 1
    `, [id_eleve, type]);
    if (dejaReussiRes.rows.length > 0)
        throw new Error(`Vous avez déjà réussi l'examen ${type} — aucune réservation nécessaire`);

    // 5. Vérifier validation externe
    if (type === 'code'    && eleve.code_externe)
        throw new Error('Vous avez validé le code en externe — aucune réservation nécessaire');
    if (type === 'creneau' && eleve.creneau_externe)
        throw new Error('Vous avez validé le créneau en externe — aucune réservation nécessaire');

    // 6. Vérifier capacité
    const nbRes = await client.query(
        `SELECT COUNT(*) AS nb FROM choisir_creneau WHERE id_creneau = $1`, [id_creneau]
    );
    const nb = Number(nbRes.rows[0].nb);
    if (nb >= capacite) throw new Error('Créneau complet');

    // ── Transaction : insertion + mise à jour disponibilité ─────────────────
    await client.query('BEGIN');
    try {
        const result = await client.query(`
            INSERT INTO choisir_creneau (id_eleve, id_creneau, date_reservation)
            VALUES ($1, $2, $3) RETURNING *
        `, [id_eleve, id_creneau, date_reservation]);

        if (nb + 1 >= capacite) {
            await client.query(
                `UPDATE creneau SET disponible = FALSE WHERE id_creneau = $1`, [id_creneau]
            );
        }

        await client.query('COMMIT');
        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    }
};

const verifierDossier1Tranche = async (
    id_eleve,
    num_tranche,
    statut
) => {
    try {
        const result = await client.query(
            `SELECT 
                paiement.num_tranche,
                paiement.type_p
             FROM paiement
             WHERE id_eleve = $1
             AND num_tranche = $2
             AND statut = $3`,
            [id_eleve, num_tranche, statut]
        );

        return result.rows[0];

    } catch (error) {
        console.error(error);
        throw error;
    }
};


const verifier2Tranche = async (id_eleve) => {
    try {
        const result = await client.query(
            `SELECT 
                paiement.num_tranche,
                paiement.type_p
             FROM paiement
             WHERE id_eleve = $1
             AND num_tranche = 2`,
            [id_eleve]
        );

        return result.rows[0];

    } catch (error) {
        console.error(error);
        throw error;
    }
};

const verifier3Tranche = async (id_eleve) => {
    try {
        const result = await client.query(
            `SELECT 
                paiement.num_tranche,
                paiement.type_p
             FROM paiement
             WHERE id_eleve = $1
             AND num_tranche = 3`,
            [id_eleve]
        );

        return result.rows[0];

    } catch (error) {
        console.error(error);
        throw error;
    }
};

const codeValide = async (id_eleve) => {

    const result = await client.query(
        `
        SELECT *
        FROM resultat_examen
        JOIN examen
            ON resultat_examen.id_exam = examen.id_examen
        WHERE examen.id_eleve = $1
        AND examen.type_examen = 'code'
        AND resultat_examen.reussi = TRUE
        `,
        [id_eleve]
    );

    return result.rows.length > 0;
};

const creneauValide = async (id_eleve) => {

    const result = await client.query(
        `
        SELECT *
        FROM resultat_examen
        JOIN examen
            ON resultat_examen.id_exam = examen.id_examen
        WHERE examen.id_eleve = $1
        AND examen.type_examen = 'creneau'
        AND resultat_examen.reussi = TRUE
        `,
        [id_eleve]
    );

    return result.rows.length > 0;
};

const getValidationsExternes = async (id_eleve) => {
    try {
        const result = await client.query(
            `
        SELECT
            code_externe,
            creneau_externe
        FROM eleve
        WHERE id_eleve = $1
        `,
            [id_eleve]
        );

        return result.rows[0];


    } catch (error) {
        console.error(error);
        throw error;
    }

};

const paiementComplet = async (id_eleve) => {
    try {
        const result = await client.query(
            `
        SELECT *
        FROM paiement
        WHERE id_eleve = $1
        AND type_p = 'complet'
        `,
            [id_eleve]
        );

        return result.rows.length > 0;
    }
    catch (error) {
        console.error(error);
        throw error;
    }
};

const dossierValide = async (id_eleve) => {
    try {
        const result = await client.query(
            `
        SELECT statut FROM eleve
        WHERE id_eleve = $1
        AND statut='valide'
        `,
            [id_eleve]
        );
        return result.rows.length > 0;

    } catch (error) {
        console.error(error);
        throw error;
    }
}

const codeExterne = async (id_eleve) => {

    try {

        const result = await client.query(
            `
            SELECT code_externe
            FROM eleve
            WHERE id_eleve = $1
            `,
            [id_eleve]
        );

        if (result.rows.length === 0) {
            return false;
        }

        return result.rows[0].code_externe;

    } catch (error) {

        console.error(error);
        throw error;
    }

};
const creneauExterne = async (id_eleve) => {

    try {

        const result = await client.query(
            `
            SELECT creneau_externe
            FROM eleve
            WHERE id_eleve = $1
            `,
            [id_eleve]
        );

        if (result.rows.length === 0) {
            return false;
        }

        return result.rows[0].creneau_externe;

    } catch (error) {

        console.error(error);
        throw error;

    }

};
const getMoniteurAffecter = async (id_eleve) => {

    try {

        const result = await client.query(
            `
            SELECT
                moniteur.id_moniteur,
                moniteur.nom,
                moniteur.email
            FROM moniteur
            JOIN eleve
            ON moniteur.id_moniteur = eleve.id_moniteur
            WHERE eleve.id_eleve = $1
            `,
            [id_eleve]
        );

        if (result.rows.length === 0) {
            return null;
        }

        return result.rows[0];

    } catch (error) {

   console.error(error);

        throw error;

    }

};

const getCreneauxDisponibles = async (id_eleve) => {
    try {
        // Récupère les droits d'accès et le moniteur de l'élève
        const eleveRes = await client.query(
            `SELECT id_moniteur, acces_cours, acces_creneau, acces_conduite,
                    code_externe, creneau_externe
             FROM eleve WHERE id_eleve = $1`, [id_eleve]
        );
        const eleve = eleveRes.rows[0];
        if (!eleve) return [];

        const id_moniteur = eleve.id_moniteur || null;

        // Vérifier les examens déjà réussis
        const codeReussi    = await client.query(
            `SELECT 1 FROM resultat_examen re
             JOIN examen ex ON ex.id_examen = re.id_exam
             WHERE ex.id_eleve=$1 AND ex.type_examen='code' AND re.reussi=true LIMIT 1`, [id_eleve]
        );
        const creneauReussi = await client.query(
            `SELECT 1 FROM resultat_examen re
             JOIN examen ex ON ex.id_examen = re.id_exam
             WHERE ex.id_eleve=$1 AND ex.type_examen='creneau' AND re.reussi=true LIMIT 1`, [id_eleve]
        );
        const conduiteReussi = await client.query(
            `SELECT 1 FROM resultat_examen re
             JOIN examen ex ON ex.id_examen = re.id_exam
             WHERE ex.id_eleve=$1 AND ex.type_examen='conduite' AND re.reussi=true LIMIT 1`, [id_eleve]
        );

        const dejaReussiCode     = codeReussi.rows.length > 0    || eleve.code_externe;
        const dejaReussiCreneau  = creneauReussi.rows.length > 0 || eleve.creneau_externe;
        const dejaReussiConduite = conduiteReussi.rows.length > 0;

        // Construire la liste des types autorisés (accès payé) ET pas encore réussis
        const typesAutorises = [];
        if (eleve.acces_cours    && !dejaReussiCode)     typesAutorises.push('code');
        if (eleve.acces_creneau  && !dejaReussiCreneau)  typesAutorises.push('creneau');
        if (eleve.acces_conduite && !dejaReussiConduite) typesAutorises.push('conduite');

        if (typesAutorises.length === 0) return [];

        const result = await client.query(`
            SELECT
                c.id_creneau,
                c.date_heure,
                c.type,
                c.capacite,
                c.disponible,
                (SELECT COUNT(*) FROM choisir_creneau cc WHERE cc.id_creneau = c.id_creneau) AS nb_reserves,
                m.nom    AS nom_moniteur,
                m.prenom AS prenom_moniteur
            FROM creneau c
            LEFT JOIN moniteur m ON m.id_moniteur = $2
            WHERE c.date_heure > NOW()
            AND   c.disponible = true
            AND   c.type = ANY($3)
            AND  (SELECT COUNT(*) FROM choisir_creneau cc WHERE cc.id_creneau = c.id_creneau) < c.capacite
            AND   c.id_creneau NOT IN (
                SELECT id_creneau FROM choisir_creneau WHERE id_eleve = $1
            )
            ORDER BY c.date_heure ASC
        `, [id_eleve, id_moniteur, typesAutorises]);

        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getProchainSeancesEleve = async (id_eleve) => {
    try {
        const result = await client.query(`
            -- Créneaux réservés à venir
            SELECT
                c.date_heure,
                c.type::text      AS type,
                'creneau'         AS source,
                NULL::text        AS lieu
            FROM choisir_creneau cc
            JOIN creneau c ON cc.id_creneau = c.id_creneau
            WHERE cc.id_eleve = $1
              AND c.date_heure > NOW()

            UNION ALL

            -- Examens officiels à venir
            SELECT
                (ex.date_exam::date + TIME '09:00:00')::timestamp AS date_heure,
                ex.type_examen::text  AS type,
                'examen'              AS source,
                ex.lieu::text         AS lieu
            FROM examen ex
            WHERE ex.id_eleve = $1
              AND ex.date_exam >= CURRENT_DATE

            ORDER BY date_heure ASC
            LIMIT 8
        `, [id_eleve]);
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const verifierDispoCreneau = async (date_heure) => {
    try {
        const result = await client.query(
            `SELECT disponible
             FROM creneau
             WHERE date_heure = $1`,
            [date_heure]
        );

        return result.rows[0];

    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getTousCours = async () => {
    try {
        const result = await client.query(
            `SELECT titre, contenu FROM cours ORDER BY titre ASC`
        );
        return result.rows;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const getCours = async (titre) => {
    try {

        const result = await client.query(
            `
            SELECT contenu
            FROM cours
            WHERE titre=$1
            `,
            [titre]
        );

        return result.rows[0];

    } catch (error) {

        console.error(error);
        throw error;

    }
};


const getResultatExamen = async (id_eleve) => {

    const result = await client.query(
        `SELECT
            examen.type_examen,
            examen.date_exam,
            examen.lieu,
            resultat_examen.reussi
        FROM examen
        JOIN resultat_examen
            ON examen.id_examen = resultat_examen.id_exam
        WHERE examen.id_eleve = $1
        ORDER BY examen.date_exam DESC`,
        [id_eleve]
    );

    return result.rows;
};

const creerPaiement = async (
    montant,
    mode_p,
    statut,
    type_p,
    num_tranche,
    id_eleve
) => {
    const result = await client.query(
        `INSERT INTO paiement (
            montant,
            mode_p,
            statut,
            type_p,
            date_p,
            num_tranche,
            id_eleve
        ) VALUES (
            $1, $2, $3, $4,
            CURRENT_DATE,
            $5, $6
        )
        RETURNING *`,
        [
            montant,     // $1
            mode_p,      // $2
            statut,      // $3
            type_p,      // $4
            num_tranche, // $5
            id_eleve     // $6
        ]
    );

    return result.rows[0];
};

const getHistoriquePaiement = async (id_eleve) => {

    const result = await client.query(`
        SELECT
            montant,
            mode_p,
            statut,
            type_p,
            date_p,
            num_tranche
        FROM paiement
        WHERE id_eleve = $1
        ORDER BY date_p DESC
    `, [id_eleve]);

    // Calculer le total payé et le reste (tous les paiements comptent)
    const paiements      = result.rows;
    const totalFormation = 26000;

    const totalPaye = paiements
        .reduce((acc, p) => acc + Number(p.montant), 0);

    const resteAPayer = totalFormation - totalPaye;

    return {
        paiements,
        resume : {
            total_formation : totalFormation,
            total_paye      : totalPaye,
            reste_a_payer   : resteAPayer,
        }
    };
};
const afficherNotifEleve = async (id_eleve) => {
try {
    const result = await client.query(
        `SELECT 
            n.le_message,
            n.date_envoi,
            COALESCE(a.nom, m.nom) AS expediteur
        FROM notification n
        JOIN notification_eleve ne 
            ON n.id_notification = ne.id_notification
        LEFT JOIN administrateur a
            ON n.id_admin = a.id_admin
        LEFT JOIN moniteur m
            ON n.id_moniteur = m.id_moniteur
        WHERE ne.id_eleve = $1
        ORDER BY n.date_envoi DESC`,
        [id_eleve]
    );

    return result.rows;

} catch (error) {
    
}
    };


// Modification des infos élève
const modificationInfos = async (
    id_eleve, nom, prenom, 
    email, num_tel, mot_de_passe
) => {
    let query;
    let params;

    if (mot_de_passe) {
        query = `
            UPDATE eleve SET
                nom          = COALESCE($2, nom),
                prenom       = COALESCE($3, prenom),
                email        = COALESCE($4, email),
                num_tel      = COALESCE($5, num_tel),
                mot_de_passe = $6
            WHERE id_eleve = $1
            RETURNING id_eleve, nom, prenom, email, num_tel
        `;
        params = [id_eleve, nom, prenom, email, num_tel, mot_de_passe];
    } else {
        query = `
            UPDATE eleve SET
                nom     = COALESCE($2, nom),
                prenom  = COALESCE($3, prenom),
                email   = COALESCE($4, email),
                num_tel = COALESCE($5, num_tel)
            WHERE id_eleve = $1
            RETURNING id_eleve, nom, prenom, email, num_tel
        `;
        params = [id_eleve, nom, prenom, email, num_tel];
    }

    const result = await client.query(query, params);
    return result.rows[0];
};
// Débloquer les accès selon la situation
const debloquerAcces = async (id_eleve, acces) => {
    // OR avec les valeurs existantes : un accès accordé ne peut jamais être retiré
    const result = await client.query(`
        UPDATE eleve
        SET
            acces_cours         = acces_cours      OR $2,
            acces_presentiel    = acces_presentiel OR $3,
            acces_creneau       = acces_creneau    OR $4,
            acces_conduite      = acces_conduite   OR $5
        WHERE id_eleve = $1
        RETURNING *
    `, [
        id_eleve,
        acces.cours      || false,
        acces.presentiel || false,
        acces.creneau    || false,
        acces.conduite   || false
    ]);

    return result.rows[0];
};

const getParcours = async (id_eleve) => {

    const result = await client.query(
        `
        SELECT
            e.id_eleve,
            e.code_externe,
            e.creneau_externe,
            e.id_moniteur,

            e.acces_cours,
            e.acces_presentiel,
            e.acces_creneau,
            e.acces_conduite,

            m.nom AS nom_moniteur,
            m.prenom AS prenom_moniteur

        FROM eleve e

        LEFT JOIN moniteur m
            ON e.id_moniteur = m.id_moniteur

        WHERE e.id_eleve = $1
        `,
        [id_eleve]
    );

    return result.rows[0];
};

const getResumePaiement = async (id_eleve) => {

    const result = await client.query(
        `
        SELECT
            COALESCE(SUM(montant),0) AS total_paye
        FROM paiement
        WHERE id_eleve = $1
        `,
        [id_eleve]
    );

    const totalPaye = Number(result.rows[0].total_paye);

    const totalFormation = 26000;

    return {
        total_paye: totalPaye,
        total_formation: totalFormation,
        reste_a_payer: totalFormation - totalPaye
    };
};

const getNombreSeances = async (id_eleve) => {

    const result = await client.query(
        `
        SELECT COUNT(*) AS nombre
        FROM choisir_creneau
        WHERE id_eleve = $1
        `,
        [id_eleve]
    );

    return Number(result.rows[0].nombre);
};

const getProchaineSeance = async (id_eleve) => {

    const result = await client.query(
        `
        SELECT
            c.date_heure,
            c.type

        FROM choisir_creneau cc

        JOIN creneau c
            ON cc.id_creneau = c.id_creneau

        WHERE cc.id_eleve = $1
        AND c.date_heure > NOW()

        ORDER BY c.date_heure ASC

        LIMIT 1
        `,
        [id_eleve]
    );

    return result.rows[0] || null;
};

const getProfil = async (id_eleve) => {
    const result = await client.query(`
        SELECT
            id_eleve,
            nom,
            prenom,
            email,
            num_tel,
            date_inscription,
            type_permis,
            code_externe,
            creneau_externe
        FROM eleve
        WHERE id_eleve = $1
    `, [id_eleve]);

    return result.rows[0];
};


module.exports = { getElevesNonAffectes, inscrireEleve, authEleve, reserverCreneau, verifierDossier1Tranche, verifier2Tranche, verifier3Tranche, codeValide, creneauValide, getValidationsExternes, paiementComplet, codeExterne, creneauExterne, getMoniteurAffecter, verifierDispoCreneau, getCreneauxDisponibles, getProchainSeancesEleve, getCours, getTousCours, getResultatExamen, creerPaiement, getHistoriquePaiement, afficherNotifEleve, dossierValide, modificationInfos, debloquerAcces, getParcours, getResumePaiement, getNombreSeances, getProchaineSeance, getProfil };