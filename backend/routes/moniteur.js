const express    = require("express");
const routeur    = express.Router();
const moniteurC  = require("../controllers/moniteurC");
const validation = require("../Middleware/validationdonnee_eleve");
const { verifierToken, roleMoniteur } = require("../Middleware/auth");

// Public
routeur.post("/login", moniteurC.loginMoniteur);

// Protégées moniteur
routeur.get("/planning/:id_moniteur",         verifierToken, roleMoniteur, moniteurC.getPlanning);
routeur.get("/liste-eleve/:id_moniteur",      verifierToken, roleMoniteur, moniteurC.getListeEleve);
routeur.post("/affecter-examen",              verifierToken, roleMoniteur, moniteurC.affecterEleveExamen);
routeur.get("/voiture/:id_moniteur",          verifierToken, roleMoniteur, moniteurC.getVoiture);
routeur.get("/notifications/:id_moniteur",    verifierToken, roleMoniteur, moniteurC.afficherNotificationMoniteur);
routeur.post("/notification-eleve",           verifierToken, roleMoniteur, moniteurC.envoiNotificationEleve);
routeur.post("/notification-tous",            verifierToken, roleMoniteur, moniteurC.envoiNotificationTous);
routeur.get("/profil/:id_moniteur",           verifierToken, roleMoniteur, moniteurC.getProfil);
routeur.put("/profil", validation.validateModification, verifierToken, roleMoniteur, moniteurC.modificationInfos);

// Propositions examen
routeur.post("/proposer-examen",                          verifierToken, roleMoniteur, moniteurC.proposerEleveExamen);
routeur.get("/propositions/:id_moniteur",                 verifierToken, roleMoniteur, moniteurC.getPropositionsMoniteur);

module.exports = routeur;
