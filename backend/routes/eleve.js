const express    = require("express");
const routeur    = express.Router();
const eleveC     = require("../controllers/eleveC");
const validation = require("../Middleware/validationdonnee_eleve");
const { verifierToken, roleEleve } = require("../Middleware/auth");
const upload     = require("../Middleware/upload");

const docFields = upload.fields([
    { name: 'carte_identite',      maxCount: 1 },
    { name: 'photo',               maxCount: 1 },
    { name: 'fiche_residence',     maxCount: 1 },
    { name: 'certificat_medical',  maxCount: 1 },
    { name: 'acte_naissance',      maxCount: 1 },
    { name: 'signature',           maxCount: 1 }
]);

// Public
routeur.post("/inscription", docFields, validation.validateInscription, eleveC.inscription);
routeur.post("/login",                                         eleveC.loginEleve);

// Protégées élève
routeur.get("/non-affectes",                     verifierToken, eleveC.getElevesNonAffectes);
routeur.post("/reservation-creneau",             verifierToken, roleEleve, eleveC.reververCreneau);
routeur.get("/moniteur/:id_eleve",               verifierToken, roleEleve, eleveC.getMoniteurAffecter);
routeur.get("/creneau-disponible",               verifierToken, roleEleve, eleveC.getCreneauDisponible);
routeur.post("/paiement-en-ligne",               verifierToken, roleEleve, eleveC.paiementEleveLigne);
routeur.get("/cours",                            verifierToken, roleEleve, eleveC.getCours);
routeur.get("/resultat-examen/:id_eleve",        verifierToken, roleEleve, eleveC.getResultatExamen);
routeur.get("/historique-paiement/:id_eleve",    verifierToken, roleEleve, eleveC.getHistoriquePaiement);
routeur.get("/notifications/:id_eleve",          verifierToken, roleEleve, eleveC.afficherNotifEleve);
routeur.get("/parcours/:id_eleve",               verifierToken, roleEleve, eleveC.getParcoursEleve);
routeur.get("/creneaux-disponibles/:id_eleve",   verifierToken, roleEleve, eleveC.getCreneauxDisponibles);
routeur.get("/prochaines-seances/:id_eleve",     verifierToken, roleEleve, eleveC.getProchainSeancesEleve);
routeur.put("/profil", validation.validateModification, verifierToken, roleEleve, eleveC.modificationInfos);
routeur.get("/profil/:id_eleve",                 verifierToken, roleEleve, eleveC.getProfil);

module.exports = routeur;
