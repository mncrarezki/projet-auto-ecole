const eleveModel = require("../models/eleveM");
const bcrypt     = require('bcrypt');
const { genererToken } = require('../Middleware/auth');

const getElevesNonAffectes = async (req, res) => {
    try {
        const eleves = await eleveModel.getElevesNonAffectes();

        if (eleves.length === 0) {
            return res.status(404).json({ message: "Aucun élève trouvé" });
        }

        res.status(200).json(eleves);

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const inscription = async (req, res) => {
    try {
        const {
            nom, prenom, email, mot_de_passe, num_tel,
            groupe_s, num_carte, type_permis
        } = req.body;

        // Convertir "oui"/"non" → boolean
        const qst_maladie     = req.body.qst_maladie  === 'oui' || req.body.qst_maladie  === true;
        const qst_prothese    = req.body.qst_prothese === 'oui' || req.body.qst_prothese === true;
        const code_externe    = req.body.code_externe    === 'true' || req.body.code_externe    === true;
        const creneau_externe = req.body.creneau_externe === 'true' || req.body.creneau_externe === true;

        // Récupérer les noms de fichiers uploadés
        const fichiers = req.files || {};
        const photo              = fichiers.photo?.[0]?.filename || null;
        const carte_identite     = fichiers.carte_identite?.[0]?.filename || null;
        const certificat_medical = fichiers.certificat_medical?.[0]?.filename || null;
        const acte_naissance     = fichiers.acte_naissance?.[0]?.filename || null;
        const fiche_residence    = fichiers.fiche_residence?.[0]?.filename || null;
        const signature          = fichiers.signature?.[0]?.filename || null;

        // Validation mot de passe : min 8 chars + majuscule + chiffre + caractère spécial
        const regexMdp = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()\-_+=]).{8,}$/;
        if (!regexMdp.test(mot_de_passe)) {
            return res.status(400).json({
                message: 'Mot de passe invalide : min 8 caractères, une majuscule, un chiffre, un caractère spécial (!@#$%...)'
            });
        }

        const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

        const eleve = await eleveModel.inscrireEleve({
            nom, prenom, email,
            mot_de_passe : hashedPassword,
            num_tel, groupe_s, num_carte, code_externe, creneau_externe,
            photo, carte_identite, certificat_medical,
            acte_naissance, fiche_residence, signature,
            type_permis, qst_maladie, qst_prothese
        });

        res.status(201).json({
            message : 'Inscription réussie ! Validation du dossier en attente.',
            eleve
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ message: 'Email ou numéro de carte déjà existant' });
        }
        res.status(500).json({ message: 'Erreur lors de l inscription', error: error.message });
    }
};

const loginEleve = async (req, res) => {
    try {
        const { id_eleve, mot_de_passe } = req.body;

        if (!id_eleve || !mot_de_passe) {
            return res.status(400).json({ message: "Identifiants obligatoires" });
        }

        const eleves = await eleveModel.authEleve(id_eleve);

        if (!eleves || eleves.length === 0) {
            return res.status(404).json({ message: "Élève introuvable" });
        }

        const eleve = eleves[0];

        const motDePasseCorrect = await bcrypt.compare(mot_de_passe, eleve.mot_de_passe);

        if (!motDePasseCorrect) {
            return res.status(401).json({ message: "Mot de passe incorrect" });
        }

        const token = genererToken({ id: eleve.id_eleve, role: 'eleve' });

        res.status(200).json({
            message : "Connexion réussie",
            token,
            eleve   : { id_eleve: eleve.id_eleve }
        });

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const reververCreneau = async (req, res) => {
    try {
        const { id_eleve, id_creneau, date_reservation } = req.body;

        if (!id_eleve || !id_creneau || !date_reservation) {
            return res.status(400).json({ message: "Données manquantes" });
        }

        const aujourdHui      = new Date();
        const dateReservation = new Date(date_reservation);

        if (dateReservation <= aujourdHui) {
            return res.status(400).json({ message: "Ce créneau est déjà passé" });
        }

        await eleveModel.reserverCreneau(id_eleve, id_creneau, date_reservation);

        return res.status(201).json({ message: "Créneau réservé avec succès" });

    } catch (error) {
        // Erreurs métier connues → 400 avec message lisible
        const messageMetier = error.message || '';
        if (
            messageMetier.includes('Accès refusé') ||
            messageMetier.includes('déjà réussi')  ||
            messageMetier.includes('externe')       ||
            messageMetier.includes('complet')       ||
            messageMetier.includes('disponible')    ||
            messageMetier.includes('introuvable')   ||
            messageMetier.includes('passé')
        ) {
            return res.status(400).json({ message: messageMetier });
        }
        // Doublon (unique constraint)
        if (error.code === '23505') {
            return res.status(400).json({ message: "Vous avez déjà réservé ce créneau" });
        }
        return res.status(500).json({ message: "Erreur serveur", error: messageMetier });
    }
};

const getMoniteurAffecter = async (req, res) => {
    try {
        const { id_eleve } = req.params;

        if (!id_eleve) {
            return res.status(400).json({ message: "id_eleve obligatoire" });
        }

        const moniteur = await eleveModel.getMoniteurAffecter(id_eleve);

        if (!moniteur) {
            return res.status(404).json({ message: "Aucun moniteur trouvé" });
        }

        res.status(200).json(moniteur);

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getCreneauDisponible = async (req, res) => {
    try {
        const { date_heure } = req.query;

        if (!date_heure) {
            return res.status(400).json({ message: "date_heure obligatoire" });
        }

        const creneau = await eleveModel.verifierDispoCreneau(date_heure);

        if (!creneau) {
            return res.status(404).json({ message: "Aucun créneau trouvé" });
        }

        res.status(200).json(creneau);

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getCreneauxDisponibles = async (req, res) => {
    try {
        const { id_eleve } = req.params;
        const creneaux = await eleveModel.getCreneauxDisponibles(id_eleve);
        res.status(200).json(creneaux || []);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const getProchainSeancesEleve = async (req, res) => {
    try {
        const { id_eleve } = req.params;
        const seances = await eleveModel.getProchainSeancesEleve(id_eleve);
        res.status(200).json(seances || []);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

const verifierCarte = (num_carte, date_expiration, cvv) => {
    if (!num_carte || !/^\d{16}$/.test(num_carte)) {
        return "Numéro de carte invalide (16 chiffres requis)";
    }
    if (!date_expiration || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(date_expiration)) {
        return "Date d'expiration invalide (MM/AA requis)";
    }
    const [mois, annee]  = date_expiration.split('/');
    const dateExpiration = new Date(2000 + parseInt(annee), parseInt(mois) - 1);
    if (dateExpiration < new Date()) {
        return "Carte expirée";
    }
    if (!cvv || !/^\d{3}$/.test(cvv)) {
        return "CVV invalide (3 chiffres requis)";
    }
    return null;
};

const paiementEleveLigne = async (req, res) => {
    try {
        const {
            montant, type_p, num_tranche, id_eleve,
            num_carte,
            date_exp, date_expiration,  // accepter les deux noms
            ccv, cvv                     // accepter les deux noms
        } = req.body;

        // mode_p est toujours 'en_ligne' pour ce formulaire
        const mode_p       = req.body.mode_p || 'en_ligne';
        const dateExp      = date_expiration || date_exp;
        const codeCvv      = cvv || ccv;

        // Pour 'complet', le montant sera calculé par le backend — pas obligatoire en entrée
        if (!type_p || !id_eleve) {
            return res.status(400).json({ message: "Données manquantes" });
        }
        if (type_p === 'tranche' && !montant) {
            return res.status(400).json({ message: "Montant obligatoire pour un paiement par tranche" });
        }

        if (mode_p === "en_ligne") {
            const erreursCarte = verifierCarte(num_carte, dateExp, codeCvv);
            if (erreursCarte) {
                return res.status(400).json({ message: "Carte invalide", erreur: erreursCarte });
            }
        }

        if (type_p !== "complet" && type_p !== "tranche") {
            return res.status(400).json({ message: "Type paiement invalide" });
        }

        if (type_p === "tranche" && !num_tranche) {
            return res.status(400).json({ message: "Numéro tranche obligatoire" });
        }

        // Vérifier si la tranche est déjà payée (individuelle ou via paiement complet)
        if (type_p === "tranche") {
            const dejaPayee  = await eleveModel.verifierDossier1Tranche(id_eleve, num_tranche, 'en_attente');
            const dejComplet = await eleveModel.paiementComplet(id_eleve);
            if (dejaPayee || dejComplet) {
                return res.status(400).json({
                    message: dejComplet
                        ? 'La formation est déjà entièrement réglée — aucune tranche supplémentaire'
                        : `La tranche ${num_tranche} a déjà été payée`
                });
            }
        }

        // Pour paiement complet : calculer le vrai reste à payer
        let montantReel = montant;
        if (type_p === "complet") {
            const historique = await eleveModel.getHistoriquePaiement(id_eleve);
            const reste = Number(historique.resume.reste_a_payer);
            if (reste <= 0) {
                return res.status(400).json({ message: "La formation est déjà entièrement réglée" });
            }
            montantReel = reste;
        }

        const tranche = type_p === "complet" ? null : num_tranche;
        const statut  = "en_attente";

        const paiement = await eleveModel.creerPaiement(
            montantReel, mode_p, statut, type_p, tranche, id_eleve
        );

        const dossier    = await eleveModel.dossierValide(id_eleve);
        const codeOk     = await eleveModel.codeValide(id_eleve);
        const codeExt    = await eleveModel.codeExterne(id_eleve);
        const creneauOk  = await eleveModel.creneauValide(id_eleve);
        const creneauExt = await eleveModel.creneauExterne(id_eleve);

        // Vérifier tous les paiements (y compris le nouveau qu'on vient d'insérer)
        const t1Paye = type_p === "complet" || num_tranche === 1
            || !!(await eleveModel.verifierDossier1Tranche(id_eleve, 1, 'en_attente'));
        const t2Paye = type_p === "complet" || num_tranche === 2
            || !!(await eleveModel.verifier2Tranche(id_eleve));
        const t3Paye = type_p === "complet" || num_tranche === 3
            || !!(await eleveModel.verifier3Tranche(id_eleve));

        const acces = { cours: false, presentiel: false, creneau: false, conduite: false };

        // Tranche 1 (ou paiement complet) + dossier valide → accès cours
        if (t1Paye && dossier) {
            acces.cours      = true;
            acces.presentiel = true;
        }
        // Tranche 2 (ou paiement complet) + code réussi ou externe → accès créneau
        if (t2Paye && (codeOk || codeExt)) {
            acces.creneau = true;
        }
        // Tranche 3 (ou paiement complet) + créneau réussi ou externe → accès conduite
        if (t3Paye && (creneauOk || creneauExt)) {
            acces.conduite = true;
        }

        await eleveModel.debloquerAcces(id_eleve, acces);

        return res.status(201).json({
            message  : "Paiement enregistré et accès mis à jour",
            paiement,
            acces
        });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const getCours = async (req, res) => {
    try {
        const { titre } = req.query;

        if (!titre) {
            // Sans titre → retourner tous les cours
            const cours = await eleveModel.getTousCours();
            return res.status(200).json(cours || []);
        }

        const contenu = await eleveModel.getCours(titre);

        if (!contenu) {
            return res.status(404).json({ message: "Cours introuvable" });
        }

        return res.status(200).json({ message: "Cours récupéré avec succès", contenu });

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const getResultatExamen = async (req, res) => {
    try {
        const { id_eleve } = req.params;

        if (!id_eleve) {
            return res.status(400).json({ message: "id_eleve obligatoire" });
        }

        const examens = await eleveModel.getResultatExamen(id_eleve);

        if (!examens || examens.length === 0) {
            return res.status(404).json({ message: "Aucun résultat d'examen trouvé" });
        }

        return res.status(200).json({ message: "Résultats récupérés avec succès", examens });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const getHistoriquePaiement = async (req, res) => {
    try {
        const { id_eleve } = req.params;

        if (!id_eleve) {
            return res.status(400).json({ message: "id_eleve obligatoire" });
        }

        const historique = await eleveModel.getHistoriquePaiement(id_eleve);

        if (!historique.paiements || historique.paiements.length === 0) {
            return res.status(404).json({ message: "Aucun paiement trouvé" });
        }

        return res.status(200).json({
            message   : "Historique récupéré avec succès",
            resume    : historique.resume,
            paiements : historique.paiements
        });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const afficherNotifEleve = async (req, res) => {
    try {
        const { id_eleve } = req.params;

        if (!id_eleve) {
            return res.status(400).json({ message: "id_eleve obligatoire" });
        }

        const notifications = await eleveModel.afficherNotifEleve(id_eleve);

        if (!notifications || notifications.length === 0) {
            return res.status(404).json({ message: "Aucune notification trouvée" });
        }

        return res.status(200).json({
            message       : "Notifications récupérées avec succès",
            notifications
        });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const getParcoursEleve = async (req, res) => {
    try {
        const { id_eleve } = req.params;

        const eleve = await eleveModel.getParcours(id_eleve);

        if (!eleve) {
            return res.status(404).json({ message: "Élève introuvable" });
        }

        const paiement        = await eleveModel.getResumePaiement(id_eleve);
        const nombreSeances   = await eleveModel.getNombreSeances(id_eleve);
        const prochaineSeance = await eleveModel.getProchaineSeance(id_eleve);

        const progression = {
            code     : !!eleve.acces_cours,
            creneau  : !!eleve.acces_creneau,
            conduite : !!eleve.acces_conduite
        };

        return res.status(200).json({
            progression,
            paiement,
            nombreSeances,
            moniteur : { nom: eleve.nom_moniteur, prenom: eleve.prenom_moniteur },
            prochaineSeance
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Erreur serveur" });
    }
};

const modificationInfos = async (req, res) => {
    try {
        const { id_eleve, nom, prenom, email, num_tel, mot_de_passe } = req.body;

        if (!id_eleve) {
            return res.status(400).json({ message: "id_eleve obligatoire" });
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

        const eleve = await eleveModel.modificationInfos(
            id_eleve, nom, prenom, email, num_tel, hashedPassword
        );

        if (!eleve) {
            return res.status(404).json({ message: "Élève introuvable" });
        }

        return res.status(200).json({ message: "Profil modifié avec succès", eleve });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ message: "Email déjà existant" });
        }
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

const getProfil = async (req, res) => {
    try {
        const { id_eleve } = req.params;

        const eleve = await eleveModel.getProfil(id_eleve);

        if (!eleve) {
            return res.status(404).json({ message: "Élève introuvable" });
        }

        return res.status(200).json({ message: "Profil récupéré avec succès", eleve });

    } catch (error) {
        return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
};

module.exports = {
    inscription,
    getElevesNonAffectes,
    loginEleve,
    getCreneauxDisponibles,
    getProchainSeancesEleve,
    reververCreneau,
    getMoniteurAffecter,
    getCreneauDisponible,
    paiementEleveLigne,
    getCours,
    getResultatExamen,
    getHistoriquePaiement,
    afficherNotifEleve,
    getParcoursEleve,
    modificationInfos,
    getProfil
};
