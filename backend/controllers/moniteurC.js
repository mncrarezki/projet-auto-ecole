const moniteurModel = require("../models/moniteurM");
const bcrypt         = require('bcrypt');
const { genererToken } = require('../Middleware/auth');

const loginMoniteur = async (req, res) => {
    try {
        const { id_moniteur, mot_de_passe } = req.body;

        if (!id_moniteur || !mot_de_passe) {
            return res.status(400).json({ message: "Identifiants obligatoires" });
        }

        const moniteurs = await moniteurModel.authMoniteur(id_moniteur);

        if (!moniteurs || moniteurs.length === 0) {
            return res.status(404).json({ message: "Moniteur introuvable" });
        }

        const moniteur = moniteurs[0];

        const motDePasseCorrect = await bcrypt.compare(mot_de_passe, moniteur.mot_de_passe);

        if (!motDePasseCorrect) {
            return res.status(401).json({ message: "Mot de passe incorrect" });
        }

        const token = genererToken({ id: moniteur.id_moniteur, role: 'moniteur' });

        res.status(200).json({
            message  : "Connexion réussie",
            token,
            moniteur : { id_moniteur: moniteur.id_moniteur }
        });

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getPlanning = async (req, res) => {
    try {
        const { id_moniteur } = req.params;

        if (!id_moniteur) {
            return res.status(400).json({ message: "id_moniteur obligatoire" });
        }

        const planning = await moniteurModel.getPlanning(id_moniteur);

        if (!planning || planning.length === 0) {
            return res.status(404).json({ message: "Aucune séance trouvée" });
        }

        return res.status(200).json({
            message : "Planning récupéré avec succès",
            planning
        });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const getListeEleve = async (req, res) => {
    try {
        const { id_moniteur } = req.params;

        if (!id_moniteur) {
            return res.status(400).json({ message: "id_moniteur obligatoire" });
        }

        const eleves = await moniteurModel.getListeEleve(id_moniteur);

        if (!eleves || eleves.length === 0) {
            return res.status(404).json({ message: "Aucun élève trouvé" });
        }

        return res.status(200).json({ message: "Liste récupérée avec succès", eleves });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const affecterEleveExamen = async (req, res) => {
    try {
        const { date_exam, type_examen, lieu, id_creneau, id_eleve } = req.body;

        if (!date_exam || !type_examen || !lieu || !id_eleve) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        const affectation = await moniteurModel.affecterEleveExamen(
            date_exam, type_examen, lieu, id_creneau, id_eleve
        );

        if (!affectation) {
            return res.status(404).json({ message: "Pas d'élève affecté" });
        }

        res.status(201).json({ message: "Élève affecté à l'examen", affectation });

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getVoiture = async (req, res) => {
    try {
        const { id_moniteur } = req.params;

        if (!id_moniteur) {
            return res.status(400).json({ message: "Id moniteur obligatoire" });
        }

        const voiture = await moniteurModel.getVoiture(id_moniteur);

        if (!voiture || voiture.length === 0) {
            return res.status(404).json({ message: "Aucune voiture affectée" });
        }

        return res.status(200).json(voiture);

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erreur serveur" });
    }
};

const afficherNotificationMoniteur = async (req, res) => {
    try {
        const { id_moniteur } = req.params;

        if (!id_moniteur) {
            return res.status(400).json({ message: "Id moniteur obligatoire" });
        }

        const notifications = await moniteurModel.afficherNotifMoniteur(id_moniteur);

        if (!notifications || notifications.length === 0) {
            return res.status(404).json({ message: "Aucune notification" });
        }

        return res.status(200).json(notifications);

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erreur serveur" });
    }
};

const envoiNotificationEleve = async (req, res) => {
    try {
        const { le_message, id_moniteur, id_eleve } = req.body;

        if (!le_message || !id_moniteur || !id_eleve) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        const notification = await moniteurModel.envoiNotificationMoniteurEleve(
            le_message, id_moniteur
        );

        await moniteurModel.associerNotificationEleve(
            notification.id_notification, id_eleve
        );

        return res.status(201).json({
            message      : "Notification envoyée avec succès",
            notification
        });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const envoiNotificationTous = async (req, res) => {
    try {
        const { le_message, id_moniteur } = req.body;

        if (!le_message || !id_moniteur) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        const notification = await moniteurModel.envoiNotificationMoniteurEleve(
            le_message, id_moniteur
        );

        const eleves = await moniteurModel.getElevesMoniteur(id_moniteur);

        if (eleves.length === 0) {
            return res.status(404).json({ message: "Aucun élève trouvé" });
        }

        for (const eleve of eleves) {
            await moniteurModel.associerNotificationEleve(
                notification.id_notification, eleve.id_eleve
            );
        }

        return res.status(201).json({
            message       : "Notification envoyée à tous les élèves",
            nombre_eleves : eleves.length,
            notification
        });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const modificationInfos = async (req, res) => {
    try {
        const { id_moniteur, nom, prenom, email, num_tel, mot_de_passe } = req.body;

        if (!id_moniteur) {
            return res.status(400).json({ message: "id_moniteur obligatoire" });
        }

        let hashedPassword = undefined;
        if (mot_de_passe) {
            const regexMdp = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()\-_+=]).{8,}$/;
            if (!regexMdp.test(mot_de_passe)) {
                return res.status(400).json({
                    message: 'Mot de passe invalide : min 8 caractères, une majuscule, un chiffre, un caractère spécial'
                });
            }
            hashedPassword = await bcrypt.hash(mot_de_passe, 10);
        }

        const moniteur = await moniteurModel.modificationInfos(
            id_moniteur, nom, prenom, email, num_tel, hashedPassword
        );

        if (!moniteur) {
            return res.status(404).json({ message: "Moniteur introuvable" });
        }

        return res.status(200).json({ message: "Profil modifié avec succès", moniteur });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ message: "Email déjà existant" });
        }
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const proposerEleveExamen = async (req, res) => {
    try {
        const { id_eleve, id_moniteur, type_examen } = req.body;

        if (!id_eleve || !id_moniteur || !type_examen) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        // Vérifier qu'une proposition en_attente n'existe pas déjà
        const proposition = await moniteurModel.proposerEleveExamen(
            id_eleve, id_moniteur, type_examen
        );

        return res.status(201).json({
            message     : "Proposition envoyée à l'administrateur",
            proposition
        });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const getPropositionsMoniteur = async (req, res) => {
    try {
        const { id_moniteur } = req.params;

        if (!id_moniteur) {
            return res.status(400).json({ message: "id_moniteur obligatoire" });
        }

        const propositions = await moniteurModel.getPropositionsMoniteur(id_moniteur);
        return res.status(200).json(propositions || []);

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const getProfil = async (req, res) => {
    try {
        const { id_moniteur } = req.params;

        const moniteur = await moniteurModel.getProfil(id_moniteur);

        if (!moniteur) {
            return res.status(404).json({ message: "Moniteur introuvable" });
        }

        return res.status(200).json({ message: "Profil récupéré avec succès", moniteur });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

module.exports = {
    loginMoniteur,
    getPlanning,
    getListeEleve,
    affecterEleveExamen,
    getVoiture,
    afficherNotificationMoniteur,
    envoiNotificationEleve,
    envoiNotificationTous,
    modificationInfos,
    getProfil,
    proposerEleveExamen,
    getPropositionsMoniteur
};
