const adminModel  = require("../models/adminM");
const eleveModel  = require('../models/eleveM');
const bcrypt      = require('bcrypt');
const { genererToken }   = require('../Middleware/auth');
const { envoyerIdEleve, envoyerIdMoniteur } = require('../services/serviceMail');

const getDemandes = async (req, res) => {
    try {
        const demandes = await adminModel.getDemandes();

        if (demandes.length === 0) {
            return res.status(404).json({ message: "Aucune demande trouvée" });
        }

        return res.status(200).json({
            message  : "Demandes récupérées avec succès",
            total    : demandes.length,
            demandes
        });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const refuserInscription = async (req, res) => {
    try {
        const { id_eleve } = req.body;

        if (!id_eleve) {
            return res.status(400).json({ message: "id_eleve obligatoire" });
        }

        await adminModel.refuserInscription(id_eleve);
        res.status(200).json({ message: "Inscription refusée" });

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const validerInscription = async (req, res) => {
    try {
        const { id_eleve } = req.body;

        if (!id_eleve) {
            return res.status(400).json({ message: "id_eleve obligatoire" });
        }

        const eleve = await adminModel.validerInscription(id_eleve);

        if (!eleve) {
            return res.status(404).json({ message: "Élève introuvable ou déjà validé" });
        }

        // Envoyer l'email avec l'identifiant
        try {
            await envoyerIdEleve(eleve.email, eleve.prenom, eleve.id_eleve);
            console.log(`✅ Email envoyé à ${eleve.email}`);
        } catch (mailErr) {
            // Ne pas bloquer la validation si l'email échoue
            console.error('⚠️ Email non envoyé :', mailErr.message);
        }

        res.status(200).json({
            message : "Inscription acceptée — email envoyé à l'élève",
            eleve
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const loginAdmin = async (req, res) => {
    try {
        const { id_admin, mot_de_passe } = req.body;

        if (!id_admin || !mot_de_passe) {
            return res.status(400).json({ message: "Identifiants obligatoires" });
        }

        const admins = await adminModel.authenAdmin(id_admin);

        if (!admins || admins.length === 0) {
            return res.status(404).json({ message: "Administrateur introuvable" });
        }

        const admin = admins[0];

        const motDePasseCorrect = await bcrypt.compare(mot_de_passe, admin.mot_de_passe);

        if (!motDePasseCorrect) {
            return res.status(401).json({ message: "Mot de passe incorrect" });
        }

        const token = genererToken({ id: admin.id_admin, role: 'admin' });

        res.status(200).json({
            message : "Connexion réussie",
            token,
            admin   : { id_admin: admin.id_admin }
        });

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const ajouterMoniteur = async (req, res) => {
    try {
        const {
            id_moniteur,
            nom,
            prenom,
            num_permis,
            email,
            mot_de_passe,
            num_tel,
            id_admin
        } = req.body;

        if (!id_moniteur || !nom || !prenom || !num_permis ||
            !email || !mot_de_passe || !id_admin) {
            return res.status(400).json({ message: 'Tous les champs sont obligatoires' });
        }

        // Validation mot de passe : min 8 chars + majuscule + chiffre + caractère spécial
        const regexMdp = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()\-_+=]).{8,}$/;
        if (!regexMdp.test(mot_de_passe)) {
            return res.status(400).json({
                message: 'Mot de passe invalide : min 8 caractères, une majuscule, un chiffre, un caractère spécial (!@#$%...)'
            });
        }

        const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

        const moniteur = await adminModel.ajouterMoniteur(
            id_moniteur, nom, num_permis, email,
            hashedPassword, id_admin, prenom, num_tel
        );

        if (!moniteur) {
            return res.status(400).json({ message: 'Erreur lors de la création du moniteur' });
        }

        // Envoyer l'email avec l'identifiant
        try {
            await envoyerIdMoniteur(email, prenom, id_moniteur);
            console.log(`✅ Email envoyé au moniteur ${email}`);
        } catch (mailErr) {
            console.error('⚠️ Email non envoyé :', mailErr.message);
        }

        res.status(201).json({ message: 'Moniteur ajouté avec succès', moniteur });

    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

const affecterVoiture = async (req, res) => {
    try {
        const { id_moniteur, id_voiture } = req.body;

        if (!id_moniteur || !id_voiture) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        // Vérifier que le moniteur n'a pas déjà une voiture affectée
        const moniteurVoiture = await adminModel.getVoitureMoniteur(id_moniteur);
        if (moniteurVoiture) {
            return res.status(400).json({
                message: `Ce moniteur a déjà la voiture "${moniteurVoiture.modele} · ${moniteurVoiture.immatriculation}" affectée. Désaffectez-la d'abord.`
            });
        }

        // Vérifier que la voiture n'est pas déjà affectée à un autre moniteur
        const voitureStatut = await adminModel.getStatutVoiture(id_voiture);
        if (!voitureStatut) {
            return res.status(404).json({ message: "Voiture introuvable" });
        }
        if (voitureStatut.statut === 'affecte') {
            return res.status(400).json({
                message: `Cette voiture est déjà affectée au moniteur "${voitureStatut.nom_moniteur}". Désaffectez-la d'abord.`
            });
        }

        const voiture = await adminModel.affecterVoiture(id_moniteur, id_voiture);
        res.status(200).json({ message: "Voiture affectée avec succès", voiture });

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur", detail: error.message });
    }
};

const affecterMoniteurEleve = async (req, res) => {
    try {
        const { id_moniteur, id_eleve } = req.body;

        if (!id_moniteur || !id_eleve) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        const eleve = await adminModel.affecterMoniteurEleve(id_moniteur, id_eleve);

        if (!eleve) {
            return res.status(404).json({
                message: "Élève introuvable ou déjà affecté à un moniteur"
            });
        }

        res.status(200).json({ message: "Moniteur affecté avec succès", eleve });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const recupListeMoniteur = async (req, res) => {
    try {
        const moniteur = await adminModel.recupListeMoniteur();
        res.status(200).json(moniteur || []);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const moniteurVoitureAffectes = async (req, res) => {
    try {
        const moniteur = await adminModel.moniteurVoitureAffectes();

        if (moniteur.length === 0) {
            return res.status(404).json({ message: "Aucun moniteur trouvé" });
        }

        res.status(200).json(moniteur);

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getListeVoitureNonAffectes = async (req, res) => {
    try {
        const voiture = await adminModel.getListeVoitureNonAffecte();

        if (voiture.length === 0) {
            return res.status(404).json({ message: "Aucune voiture trouvée" });
        }

        res.status(200).json(voiture);

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const creerPaiementEspece = async (req, res) => {
    try {
        const { montant, mode_p, type_p, num_tranche, id_eleve } = req.body;

        if (!montant || !mode_p || !type_p || !id_eleve) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        if (mode_p !== "en_espece") {
            return res.status(400).json({ message: "Mode paiement invalide" });
        }

        if (type_p !== "complet" && type_p !== "tranche") {
            return res.status(400).json({ message: "Type paiement invalide" });
        }

        if (type_p === "tranche" && !num_tranche) {
            return res.status(400).json({ message: "Numéro tranche obligatoire" });
        }

        const tranche = type_p === "complet" ? null : num_tranche;
        const statut  = "en_attente";

        const paiement = await eleveModel.creerPaiement(
            montant, mode_p, statut, type_p, tranche, id_eleve
        );

        return res.status(201).json({
            message  : "Paiement enregistré avec succès",
            paiement
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const insererResultatExamen = async (req, res) => {
    try {
        const { reussi, id_exam } = req.body;

        if (reussi === undefined || !id_exam) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        const resultat = await adminModel.insererResultatExamen(reussi, id_exam);

        res.status(201).json({ message: "Résultat examen enregistré", resultat });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const ajouterSeance = async (req, res) => {
    try {
        const { date_heure, duree, statut, id_creneau, id_moniteur, id_voiture } = req.body;

        if (!date_heure || !duree || !id_creneau || !id_moniteur || !id_voiture) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        await adminModel.ajouterSeance(
            date_heure, duree,
            statut || 'planifie',
            id_creneau, id_moniteur, id_voiture
        );

        res.status(201).json({ message: "Séance ajoutée avec succès" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const demandeInscriptionEleve = async (req, res) => {
    try {
        const liste = await adminModel.demandeInscriptionEleve();

        if (!liste || liste.length === 0) {
            return res.status(404).json({ message: "Aucun élève en attente d'inscription" });
        }

        res.status(200).json(liste);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const voirDossierEleve = async (req, res) => {
    try {
        const { id_eleve } = req.params;

        if (!id_eleve) {
            return res.status(400).json({ message: "id_eleve obligatoire" });
        }

        const dossier = await adminModel.voirDossierEleve(id_eleve);

        if (!dossier || dossier.length === 0) {
            return res.status(404).json({ message: "Dossier vide ou introuvable" });
        }

        res.status(200).json(dossier);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getEleves = async (req, res) => {
    try {
        const eleves = await adminModel.getEleves();
        res.status(200).json(eleves || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const supprimerMoniteur = async (req, res) => {
    try {
        const { id_moniteur } = req.params;
        await adminModel.supprimerMoniteur(id_moniteur);
        res.status(200).json({ message: "Moniteur supprimé" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const listeVehicule = async (req, res) => {
    try {
        const liste = await adminModel.listeVehicule();

        if (!liste || liste.length === 0) {
            return res.status(404).json({ message: "Aucun véhicule trouvé" });
        }

        res.status(200).json(liste);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const ajouterExamen = async (req, res) => {
    try {
        const { type_exam, date_examen, lieu } = req.body;

        if (!type_exam || !date_examen || !lieu) {
            return res.status(400).json({ message: "Informations manquantes" });
        }

        const dateExamen  = new Date(date_examen);
        const maintenant  = new Date();

        // Refuser si la date est déjà passée
        if (dateExamen <= maintenant) {
            return res.status(400).json({
                message : "Date invalide — l'examen doit être planifié dans le futur. Vérifiez la date et l'heure."
            });
        }

        // Refuser si c'est aujourd'hui mais l'heure est passée
        const aujourdhui = new Date();
        aujourdhui.setHours(0, 0, 0, 0);
        const dateSeul = new Date(dateExamen);
        dateSeul.setHours(0, 0, 0, 0);

        if (dateSeul.getTime() === aujourdhui.getTime() && dateExamen <= maintenant) {
            return res.status(400).json({
                message : "Heure déjà passée — choisissez une heure future pour aujourd'hui."
            });
        }

        await adminModel.ajouterExamen(type_exam, date_examen, lieu);
        res.status(201).json({ message: "Examen ajouté" });

    } catch (error) {
        console.error('Erreur ajouterExamen:', error.message);
        res.status(500).json({ message: "Erreur serveur", detail: error.message });
    }
};

const getNotificationsAdmin = async (req, res) => {
    try {
        const notifs = await adminModel.getNotificationsAdmin();
        res.status(200).json(notifs || []);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const ajouterVehicule = async (req, res) => {
    try {
        const { modele, immatriculation } = req.body;
        if (!modele || !immatriculation) {
            return res.status(400).json({ message: "Modèle et immatriculation obligatoires" });
        }
        const vehicule = await adminModel.ajouterVehicule(modele, immatriculation);
        res.status(201).json({ message: "Véhicule ajouté", vehicule });
    } catch (error) {
        if (error.code === '23505') return res.status(400).json({ message: "Immatriculation déjà existante" });
        res.status(500).json({ message: "Erreur serveur", detail: error.message });
    }
};

const supprimerVehicule = async (req, res) => {
    try {
        const { id_voiture } = req.params;
        await adminModel.supprimerVehicule(id_voiture);
        res.status(200).json({ message: "Véhicule supprimé" });
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const desaffecterVehicule = async (req, res) => {
    try {
        const { id_voiture } = req.params;
        await adminModel.desaffecterVehicule(id_voiture);
        res.status(200).json({ message: "Véhicule désaffecté" });
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const supprimerExamen = async (req, res) => {
    try {
        const { id_examen } = req.params;
        const examen = await adminModel.supprimerExamen(id_examen);
        if (!examen) return res.status(404).json({ message: "Examen introuvable" });
        res.status(200).json({ message: "Session supprimée" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getExamensProchains = async (req, res) => {
    try {
        const examen = await adminModel.getExamensProchains();
        res.status(200).json(examen || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const saveNotificationAdminEleve = async (req, res) => {
    try {
        const { le_message, id_admin, id_eleve } = req.body;
        const date_envoi = new Date();

        if (!le_message || !id_admin || !id_eleve) {
            return res.status(400).json({ message: "Données incomplètes" });
        }

        const notification = await adminModel.saveNotificationAdminEleve(
            le_message, date_envoi, id_admin, id_eleve
        );

        res.status(201).json({ message: "Notification envoyée", notification });

    } catch (error) {
        console.error('Erreur notification élève:', error.message);
        res.status(500).json({ message: "Erreur serveur", detail: error.message });
    }
};

const saveNotificationAdminMoniteur = async (req, res) => {
    try {
        const { le_message, id_admin, id_moniteur } = req.body;
        const date_envoi = new Date();

        if (!le_message || !id_admin || !id_moniteur) {
            return res.status(400).json({ message: "Données incomplètes" });
        }

        const notification = await adminModel.saveNotificationAdminMoniteur(
            le_message, date_envoi, id_admin, id_moniteur
        );

        res.status(201).json({ message: "Notification envoyée", notification });

    } catch (error) {
        console.error('Erreur notification moniteur:', error.message);
        res.status(500).json({ message: "Erreur serveur", detail: error.message });
    }
};

const saveNotificationAdminMoniteurEleve = async (req, res) => {
    try {
        const { le_message, id_admin, id_moniteur, id_eleve } = req.body;

        if (!le_message || !id_admin || !id_moniteur || !id_eleve) {
            return res.status(400).json({ message: "Données incomplètes" });
        }

        const notification = await adminModel.saveNotificationAdminMoniteurEleve(
            le_message, id_admin, id_moniteur, id_eleve
        );

        res.status(201).json({ message: "Notification envoyée", notification });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const supprimerCreneau = async (req, res) => {
    try {
        const { id_creneau } = req.params;
        if (!id_creneau) {
            return res.status(400).json({ message: "id_creneau obligatoire" });
        }
        const creneau = await adminModel.supprimerCreneau(id_creneau);
        if (!creneau) {
            return res.status(404).json({ message: "Créneau introuvable" });
        }
        res.status(200).json({ message: "Créneau supprimé avec succès" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const ajouterCreneau = async (req, res) => {
    try {
        const { date_heure, dispo, type_creneau, capacite } = req.body;
        const id_admin = req.user.id; // depuis le token JWT

        if (!date_heure || !type_creneau || !capacite) {
            return res.status(400).json({ message: "Données incomplètes" });
        }

        const creneau = await adminModel.ajouterCreneau(
            date_heure,
            dispo !== undefined ? dispo : true,
            id_admin,
            type_creneau,
            parseInt(capacite)
        );

        res.status(201).json({ message: "Créneau ajouté avec succès", creneau });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const getExamensAvecCandidats = async (req, res) => {
    try {
        const examens = await adminModel.getExamensAvecCandidats();
        res.status(200).json(examens || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getDerniersPaiements = async (req, res) => {
    try {
        const paiements = await adminModel.getDerniersPaiements();
        res.status(200).json(paiements || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getActiviteRecente = async (req, res) => {
    try {
        const activite = await adminModel.getActiviteRecente();
        res.status(200).json(activite || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getProfilAdmin = async (req, res) => {
    try {
        const { id_admin } = req.params;
        const profil = await adminModel.getProfilAdmin(id_admin);
        if (!profil) return res.status(404).json({ message: "Administrateur introuvable" });
        res.status(200).json(profil);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getPropositionsExamen = async (req, res) => {
    try {
        const propositions = await adminModel.getPropositionsExamen();
        return res.status(200).json(propositions || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getExamensPlacesLibres = async (req, res) => {
    try {
        const examens = await adminModel.getExamensPlacesLibres();
        return res.status(200).json(examens || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const affecterPropositionExamen = async (req, res) => {
    try {
        const { id_proposition, id_examen, id_eleve } = req.body;

        if (!id_proposition || !id_examen || !id_eleve) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        // Vérifier qu'il reste une place libre dans cet examen
        const placesLibres = await adminModel.getExamensPlacesLibres();
        const examenCible = placesLibres.find(
            e => String(e.id_examen) === String(id_examen)
        );

        if (!examenCible) {
            return res.status(400).json({
                message: "Aucune place disponible pour cet examen ou examen introuvable"
            });
        }

        const result = await adminModel.affecterEleveAExamen(
            id_proposition, id_examen, id_eleve
        );

        res.status(200).json({ message: "Élève affecté à l'examen avec succès", result });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const refuserPropositionExamen = async (req, res) => {
    try {
        const { id_proposition } = req.params;

        if (!id_proposition) {
            return res.status(400).json({ message: "id_proposition obligatoire" });
        }

        const proposition = await adminModel.refuserProposition(id_proposition);

        if (!proposition) {
            return res.status(404).json({ message: "Proposition introuvable" });
        }

        res.status(200).json({ message: "Proposition refusée", proposition });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const afficherPlanning = async (req, res) => {
    try {
        const result = await adminModel.afficherPlanning();

        if (!result || result.length === 0) {
            return res.status(404).json({ message: "Planning vide" });
        }

        res.status(200).json(result);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

module.exports = {
    getNotificationsAdmin,
    ajouterVehicule,
    supprimerVehicule,
    desaffecterVehicule,
    supprimerExamen,
    getExamensAvecCandidats,
    getDerniersPaiements,
    getActiviteRecente,
    supprimerCreneau,
    getDemandes,
    refuserInscription,
    validerInscription,
    loginAdmin,
    ajouterMoniteur,
    affecterVoiture,
    affecterMoniteurEleve,
    recupListeMoniteur,
    moniteurVoitureAffectes,
    getListeVoitureNonAffectes,
    creerPaiementEspece,
    insererResultatExamen,
    ajouterSeance,
    demandeInscriptionEleve,
    voirDossierEleve,
    getEleves,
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
    getExamensPlacesLibres,
    affecterPropositionExamen,
    refuserPropositionExamen,
    getProfilAdmin
};
