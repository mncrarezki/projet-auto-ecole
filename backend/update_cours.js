const { Pool } = require('pg');
require('dotenv').config();
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'postgres',
  port: process.env.DB_PORT || 5432, password: process.env.DB_PASSWORD || 'nadine',
  database: process.env.DB_NAME || 'pfe'
});

async function run() {
  // Supprimer les 2 cours
  await pool.query("DELETE FROM cours WHERE titre IN ('Alcool et substances','Premiers secours')");
  console.log('Supprimés : Alcool et substances, Premiers secours');

  const cours = [
    {
      id: 1,
      titre: 'Code de la route — Introduction',
      contenu: `Bienvenue dans votre formation au code de la route algérien. Ce cours vous présente les bases indispensables pour réussir votre examen et conduire en toute sécurité.

POURQUOI LE CODE DE LA ROUTE ?
Le code de la route est un ensemble de règles qui organisent la circulation. Il a pour objectif de prévenir les accidents, d'organiser la circulation et de protéger tous les usagers.

LES CATEGORIES DE PERMIS EN ALGERIE
• Permis A : motocyclettes (cylindree >= 50 cm3)
• Permis A1 : cyclomoteurs (< 50 cm3)
• Permis B : voitures particulieres (jusqu'a 9 places)
• Permis C : poids lourds (> 3,5 tonnes)
• Permis D : transport en commun (bus, cars)

LES OBLIGATIONS DU CONDUCTEUR
Avant de prendre la route, vous devez vous assurer que :
1. Votre permis de conduire est valide et adapte au vehicule
2. Le vehicule est assure (assurance RC obligatoire)
3. La vignette technique (controle technique) est a jour
4. Vous n etes ni sous l effet de l alcool ni de drogues (taux legal : 0,00 g/L)
5. Les equipements de securite sont presents (triangle, gilet reflechissant)

LES DOCUMENTS OBLIGATOIRES A BORD
• Permis de conduire
• Carte grise du vehicule
• Attestation d assurance en cours de validite
• Vignette de controle technique

LES INFRACTIONS ET SANCTIONS
• Contraventions mineures : amende simple
• Contraventions graves : amende + retrait de points
• Delits (conduite en etat d ivresse, grand exces de vitesse) : amende + suspension du permis + emprisonnement possible

CONSEIL POUR L EXAMEN
L examen theorique comporte des questions a choix multiples portant sur la signalisation, les priorites, les vitesses et le comportement au volant. Un score minimum de 70% est requis.`
    },
    {
      id: 2,
      titre: 'Signalisation routière',
      contenu: `La signalisation routiere en Algerie comprend trois grandes familles de panneaux.

PANNEAUX DE DANGER (triangulaires, fond blanc, bordure rouge)
Ils avertissent d un danger a venir :
• Triangle avec point d exclamation : danger non precise
• Triangle avec virage : virage dangereux a gauche ou a droite
• Triangle avec enfants : passage d enfants / zone scolaire
• Triangle avec dos-d ane : ralentisseur ou passage a niveau

PANNEAUX D INTERDICTION (ronds, fond blanc, bordure rouge)
Ils interdisent une action au conducteur :
• Cercle barre d une diagonale rouge : interdiction de passer
• Chiffre dans un cercle rouge (ex: 50) : vitesse maximale autorisee
• Panneau Sens interdit : acces interdit dans ce sens
• Ligne blanche continue : interdiction de depasser

PANNEAUX D OBLIGATION (ronds, fond bleu)
Ils imposent une action :
• Fleche droite bleue : suivre la direction indiquee
• Rond bleu avec bicyclette : piste cyclable obligatoire

PANNEAUX D INFORMATION (rectangulaires, fond bleu ou vert)
Ils informent le conducteur :
• Panneau bleu avec P : parking autorise
• Panneau vert avec nom de ville : entree en agglomeration
• Panneau bleu avec hopital : services a proximite

SIGNALISATION HORIZONTALE (marquages au sol)
• Ligne blanche continue : interdiction de depassement
• Ligne blanche discontinue : separation des voies, franchissement autorise
• Ligne jaune continue : interdiction de stationner
• Passage pieton (bandes blanches) : priorite absolue aux pietons

A RETENIR
Respecter la signalisation est obligatoire. Tout manquement peut entrainer une amende ou le retrait du permis.`
    },
    {
      id: 3,
      titre: 'Priorités et intersections',
      contenu: `Les regles de priorite sont fondamentales pour la securite routiere. Une mauvaise application est cause d accidents graves.

LA REGLE GENERALE : PRIORITE A DROITE
A tout carrefour sans signalisation, vous devez ceder le passage a tout vehicule venant de votre droite. Exemple : si un vehicule arrive de la rue a votre droite, meme si vous etes sur une route plus large, vous devez le laisser passer.

EXCEPTIONS A LA PRIORITE A DROITE
• Route a grande circulation (panneau jaune en losange) : vous etes prioritaire sur toutes les intersections secondaires.
• Panneau STOP : arret complet obligatoire, regarder des deux cotes, ceder passage a tous.
• Panneau Cedez le passage (triangle rouge pointe en bas) : ralentir et ceder passage si necessaire.

LES GIRATOIRES (ronds-points)
Les vehicules deja engages dans le giratoire sont prioritaires sur ceux qui veulent y entrer. Avant d entrer, regarder a gauche et ceder le passage si necessaire.

LES PIETONS
• Sur un passage cloute : le pieton est toujours prioritaire. Le conducteur DOIT s arreter.
• Hors passage cloute : le pieton n a pas priorite, mais le conducteur doit rester vigilant.

LES VEHICULES PRIORITAIRES (sirene et/ou gyrophare allumes)
Pompiers, police, SAMU, protection civile : ils ont priorite absolue. Serrez-vous a droite ou arretez-vous pour les laisser passer.

CAS PRATIQUES FREQUENTS
1. Voie sur berge debouchant sur une route nationale : vous n avez pas priorite.
2. Sortie de parking ou chemin prive : vous cedez le passage a tous.
3. Intersection en T : le vehicule sur la barre horizontale a priorite.

SANCTIONS
Non-respect des priorites : amende lourde + points de permis retires.`
    },
    {
      id: 4,
      titre: 'Vitesses et distances de sécurité',
      contenu: `La vitesse est le premier facteur d accidents mortels. Connaitre les limites et savoir adapter sa vitesse est essentiel.

LIMITES DE VITESSE EN ALGERIE
• En agglomeration (ville) : 50 km/h
• Hors agglomeration (route nationale) : 100 km/h
• Sur voie express : 100 km/h
• Sur autoroute : 120 km/h

PAR TEMPS DE PLUIE OU MAUVAISE VISIBILITE
• En agglomeration : 50 km/h (inchange)
• Hors agglomeration : 80 km/h (-20 km/h)
• Autoroute : 100 km/h (-20 km/h)

LA DISTANCE DE SECURITE
La distance de securite est l espace minimum a maintenir entre votre vehicule et celui qui vous precede.
Regle des 2 secondes : choisissez un repere fixe. Le temps que le vehicule devant l atteint, comptez "mille un, mille deux". Votre voiture doit encore etre a ce repere.

Distances approximatives selon la vitesse :
• A 50 km/h : 28 metres
• A 80 km/h : 44 metres
• A 100 km/h : 55 metres
• A 120 km/h : 66 metres

DISTANCE DE FREINAGE
La distance de freinage augmente avec le carre de la vitesse :
• A 50 km/h : environ 14 m
• A 100 km/h : environ 55 m (4 fois plus !)
• Par pluie ou chaussee glissante : multiplier par 2

LES RADARS ET CONTROLES
Des radars fixes et mobiles controlent les vitesses sur toutes les routes algeriennes. Les exces de vitesse entrainent :
• Amende
• Retrait de points
• Immobilisation du vehicule (grands exces)
• Suspension ou annulation du permis

ADAPTER SA VITESSE
Meme si la limite est 100 km/h, si la route est en mauvais etat, s il y a du brouillard, si vous etes fatigue : ralentissez. La regle d or : adapter sa vitesse aux conditions reelles.`
    }
  ];

  for (const c of cours) {
    await pool.query('UPDATE cours SET titre=$1, contenu=$2 WHERE id_cours=$3', [c.titre, c.contenu, c.id]);
    console.log('Mis a jour:', c.titre);
  }

  const r = await pool.query('SELECT id_cours, titre FROM cours ORDER BY id_cours');
  console.log('\nCours restants:');
  r.rows.forEach(c => console.log(' -', c.id_cours, c.titre));

  await pool.end();
}

run().catch(e => { console.error(e.message); pool.end(); });
