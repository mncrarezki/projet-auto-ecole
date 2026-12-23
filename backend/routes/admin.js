const express    = require("express");
const routeur    = express.Router();
const adminC     = require("../controllers/adminC");
const validation = require("../Middleware/validationdonnee_eleve");
const { verifierToken, roleAdmin } = require("../Middleware/auth");

// Public
routeur.post("/login",                       adminC.loginAdmin);
routeur.get("/activite-recente",             verifierToken, roleAdmin, adminC.getActiviteRecente);
routeur.get("/derniers-paiements",           verifierToken, roleAdmin, adminC.getDerniersPaiements);
routeur.get("/examens-candidats",            verifierToken, roleAdmin, adminC.getExamensAvecCandidats);

// Protégées admin
routeur.get("/demandes",                     verifierToken, roleAdmin, adminC.getDemandes);
routeur.get("/eleves",                       verifierToken, roleAdmin, adminC.getEleves);
routeur.get("/eleve/:id_eleve/dossier",      verifierToken, roleAdmin, adminC.voirDossierEleve);
routeur.get("/demandes-inscription",         verifierToken, roleAdmin, adminC.demandeInscriptionEleve);
routeur.put("/refuser-inscription",          verifierToken, roleAdmin, adminC.refuserInscription);
routeur.put("/valider-inscription",          verifierToken, roleAdmin, adminC.validerInscription);
routeur.post("/inscription-moniteur",        verifierToken, roleAdmin, adminC.ajouterMoniteur);
routeur.delete("/moniteur/:id_moniteur",     verifierToken, roleAdmin, adminC.supprimerMoniteur);
routeur.get("/liste-moniteur",               verifierToken, roleAdmin, adminC.recupListeMoniteur);
routeur.get("/liste-moniteur-voiture",       verifierToken, roleAdmin, adminC.moniteurVoitureAffectes);
routeur.get("/liste-voiture-non-affectes",   verifierToken, roleAdmin, adminC.getListeVoitureNonAffectes);
routeur.get("/liste-vehicules",              verifierToken, roleAdmin, adminC.listeVehicule);
routeur.post("/vehicule",                    verifierToken, roleAdmin, adminC.ajouterVehicule);
routeur.delete("/vehicule/:id_voiture",      verifierToken, roleAdmin, adminC.supprimerVehicule);
routeur.put("/vehicule/:id_voiture/desaffecter", verifierToken, roleAdmin, adminC.desaffecterVehicule);
routeur.put("/affecter-voiture",             verifierToken, roleAdmin, adminC.affecterVoiture);
routeur.put("/affecter-moniteur-eleve",      verifierToken, roleAdmin, adminC.affecterMoniteurEleve);
routeur.post("/paiement-espece",             verifierToken, roleAdmin, adminC.creerPaiementEspece);
routeur.post("/seance",                      verifierToken, roleAdmin, adminC.ajouterSeance);
routeur.post("/creneau",                     verifierToken, roleAdmin, adminC.ajouterCreneau);
routeur.delete("/creneau/:id_creneau",       verifierToken, roleAdmin, adminC.supprimerCreneau);
routeur.get("/planning",                     verifierToken, roleAdmin, adminC.afficherPlanning);
routeur.post("/examen",                      verifierToken, roleAdmin, adminC.ajouterExamen);
routeur.delete("/examen/:id_examen",         verifierToken, roleAdmin, adminC.supprimerExamen);
routeur.get("/examens-prochains",            verifierToken, roleAdmin, adminC.getExamensProchains);
routeur.post("/resultat-examen",             verifierToken, roleAdmin, adminC.insererResultatExamen);
routeur.get("/notifications",                verifierToken, roleAdmin, adminC.getNotificationsAdmin);
routeur.post("/notification-eleve",          verifierToken, roleAdmin, adminC.saveNotificationAdminEleve);
routeur.post("/notification-moniteur",       verifierToken, roleAdmin, adminC.saveNotificationAdminMoniteur);
routeur.post("/notification-tous",           verifierToken, roleAdmin, adminC.saveNotificationAdminMoniteurEleve);

// Propositions examen (moniteur → admin)
routeur.get("/propositions-examen",                          verifierToken, roleAdmin, adminC.getPropositionsExamen);
routeur.get("/examens-places-libres",                        verifierToken, roleAdmin, adminC.getExamensPlacesLibres);
routeur.put("/propositions-examen/affecter",                 verifierToken, roleAdmin, adminC.affecterPropositionExamen);
routeur.put("/propositions-examen/:id_proposition/refuser",  verifierToken, roleAdmin, adminC.refuserPropositionExamen);
routeur.get("/profil/:id_admin",                             verifierToken, roleAdmin, adminC.getProfilAdmin);

module.exports = routeur;
