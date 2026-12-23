const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  port: process.env.DB_PORT || 5432,
  password: process.env.DB_PASSWORD || 'nadine',
  database: process.env.DB_NAME || 'pfe'
});

async function run() {
  const hash = await bcrypt.hash('Nadine@2026', 10);

  // ── MONITEURS (3) ──────────────────────────────────────────────────────────
  const moniteurs = [
    { id:'MONA1B2', nom:'Menacer',  prenom:'Arezki',  permis:'12345', email:'menacer.arezki@isem.dz',  tel:'0555112233' },
    { id:'MONC3D4', nom:'Boudiaf',  prenom:'Karim',   permis:'23456', email:'boudiaf.karim@isem.dz',   tel:'0666223344' },
    { id:'MONE5F6', nom:'Hamadi',   prenom:'Sofiane', permis:'34567', email:'hamadi.sofiane@isem.dz',  tel:'0777334455' },
  ];
  for (const m of moniteurs) {
    await pool.query(
      `INSERT INTO moniteur (id_moniteur,nom,num_permis,email,mot_de_passe,id_admin,prenom,num_tel)
       VALUES($1,$2,$3,$4,$5,'ADMFECP',$6,$7) ON CONFLICT (id_moniteur) DO NOTHING`,
      [m.id, m.nom, m.permis, m.email, hash, m.prenom, m.tel]
    );
    console.log('  Moniteur:', m.id, m.nom, m.prenom);
  }
  console.log('OK Moniteurs (3)');

  // ── VOITURES (3) ───────────────────────────────────────────────────────────
  const voitures = [
    { immat:'01|23456-16', modele:'Renault Symbol 2021', id_mon:'MONA1B2' },
    { immat:'02|34567-16', modele:'Peugeot 301 2022',   id_mon:'MONC3D4' },
    { immat:'03|45678-16', modele:'Dacia Logan 2023',   id_mon:'MONE5F6' },
  ];
  for (const v of voitures) {
    const r = await pool.query(
      `INSERT INTO voiture (immatriculation,modele,id_moniteur,statut)
       VALUES($1,$2,$3,'affecte') ON CONFLICT (immatriculation) DO NOTHING RETURNING id_voiture`,
      [v.immat, v.modele, v.id_mon]
    );
    if (!r.rows[0]) { console.log('  Voiture deja existante:', v.modele); continue; }
    console.log('  Voiture', r.rows[0].id_voiture, v.modele);
  }
  console.log('OK Voitures (3)');

  // ── ÉLÈVES (5) ──────────────────────────────────────────────────────────────
  const eleves = [
    { id:'ELV001AA', nom:'Amrani',  prenom:'Yasmine', email:'yasmine.amrani@gmail.com', tel:'0555001122', mon:'MONA1B2', carte:'199012345678901234', grp:'A+', cours:true,  creneau:true,  conduite:true,  code_ext:false, cren_ext:false },
    { id:'ELV002BB', nom:'Kaci',    prenom:'Djamel',  email:'djamel.kaci@gmail.com',    tel:'0666002233', mon:'MONA1B2', carte:'198905678901234567', grp:'B+', cours:true,  creneau:true,  conduite:false, code_ext:false, cren_ext:false },
    { id:'ELV003CC', nom:'Oukaci',  prenom:'Lina',    email:'lina.oukaci@gmail.com',    tel:'0777003344', mon:'MONC3D4', carte:'200112349876543210', grp:'O+', cours:true,  creneau:false, conduite:false, code_ext:false, cren_ext:false },
    { id:'ELV004DD', nom:'Ferhat',  prenom:'Mehdi',   email:'mehdi.ferhat@gmail.com',   tel:'0555004455', mon:'MONC3D4', carte:'199807654321098765', grp:'A+', cours:true,  creneau:true,  conduite:false, code_ext:true,  cren_ext:false },
    { id:'ELV005EE', nom:'AitSaid', prenom:'Sonia',   email:'sonia.aitsaid@gmail.com',  tel:'0666005566', mon:'MONE5F6', carte:'200209871234567890', grp:'B+', cours:false, creneau:false, conduite:false, code_ext:false, cren_ext:false },
  ];
  for (const e of eleves) {
    await pool.query(
      `INSERT INTO eleve
        (id_eleve,nom,prenom,email,mot_de_passe,num_tel,statut,id_admin,id_moniteur,date_inscription,
         code_externe,creneau_externe,type_permis,acces_cours,acces_presentiel,acces_creneau,acces_conduite,
         qst_maladie,qst_prothese,photo,carte_identite,certificat_medical,acte_naissance,
         fiche_residence,signature,num_carte,groupe_s)
       VALUES($1,$2,$3,$4,$5,$6,'valide','ADMFECP',$7,CURRENT_DATE,$8,$9,'B',$10,$10,$11,$12,
              false,false,'','','','','','',       $13,$14)
       ON CONFLICT (id_eleve) DO NOTHING`,
      [e.id, e.nom, e.prenom, e.email, hash, e.tel, e.mon,
       e.code_ext, e.cren_ext, e.cours, e.creneau, e.conduite, e.carte, e.grp]
    );
    console.log('  Eleve:', e.id, e.nom, e.prenom);
  }
  console.log('OK Eleves (5)');

  // ── COURS (5) ───────────────────────────────────────────────────────────────
  const cours = [
    { t:'Signalisation routiere',      c:'Les panneaux triangulaires rouges indiquent un danger. Les ronds rouges indiquent une interdiction. Les ronds bleus indiquent une obligation. Les carres bleus informent. Maitriser ces categories est indispensable pour reussir le code.' },
    { t:'Priorites et intersections',  c:'A un carrefour sans signalisation, la priorite est accordee au vehicule venant de droite. Les giratoires donnent priorite aux vehicules deja engages. Le panneau STOP impose un arret complet avant de ceder le passage.' },
    { t:'Vitesses et distances',       c:'En agglomeration : 50 km/h. Hors agglomeration : 100 km/h. Autoroute : 120 km/h. Par pluie reduire de 10 km/h. La distance de securite est d\'au moins 2 secondes. A 100 km/h cela represente environ 55 metres.' },
    { t:'Alcool et substances',        c:'En Algerie le taux legal est 0,00 g/L de sang. Toute consommation d\'alcool avant de conduire est interdite. Les drogues sont egalement interdites. Les sanctions vont du retrait de permis a l\'emprisonnement.' },
    { t:'Premiers secours',            c:'En cas d\'accident : securiser (triangle a 100m, gilet), alerter (1021 protection civile, 1548 gendarmerie), secourir sans deplacer les blesses sauf danger imminent. Ne jamais deplacer une personne inconsciente.' },
  ];
  for (const c of cours) {
    await pool.query(
      `INSERT INTO cours (titre, contenu) VALUES ($1,$2)`,
      [c.t, c.c]
    );
    console.log('  Cours:', c.t);
  }
  console.log('OK Cours (5)');

  // ── CRÉNEAUX (12 futurs) ────────────────────────────────────────────────────
  const today = new Date();
  const addDays = (n, h) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    d.setHours(h, 0, 0, 0);
    return d.toISOString();
  };
  const creneauxData = [
    { days:1,  h:8,  type:'code',     cap:5 },
    { days:1,  h:10, type:'code',     cap:5 },
    { days:2,  h:9,  type:'creneau',  cap:3 },
    { days:2,  h:11, type:'creneau',  cap:3 },
    { days:3,  h:8,  type:'conduite', cap:2 },
    { days:3,  h:10, type:'conduite', cap:2 },
    { days:5,  h:9,  type:'code',     cap:5 },
    { days:5,  h:14, type:'creneau',  cap:3 },
    { days:7,  h:8,  type:'conduite', cap:2 },
    { days:8,  h:9,  type:'code',     cap:5 },
    { days:10, h:10, type:'creneau',  cap:3 },
    { days:12, h:8,  type:'conduite', cap:2 },
  ];
  const creneauxIds = [];
  for (const c of creneauxData) {
    const r = await pool.query(
      `INSERT INTO creneau (date_heure,type,id_admin,capacite,disponible)
       VALUES($1,$2,'ADMFECP',$3,true) RETURNING id_creneau`,
      [addDays(c.days, c.h), c.type, c.cap]
    );
    creneauxIds.push({ id: r.rows[0].id_creneau, type: c.type });
  }
  console.log('OK Creneaux (12)');

  // ── RÉSERVATIONS ────────────────────────────────────────────────────────────
  const res = [
    { eleve:'ELV001AA', type:'conduite' },
    { eleve:'ELV002BB', type:'creneau'  },
    { eleve:'ELV003CC', type:'code'     },
    { eleve:'ELV004DD', type:'creneau'  },
  ];
  for (const r of res) {
    const creneau = creneauxIds.find(c => c.type === r.type);
    if (creneau) {
      await pool.query(
        `INSERT INTO choisir_creneau (id_eleve,id_creneau,date_reservation)
         VALUES($1,$2,NOW()) ON CONFLICT DO NOTHING`,
        [r.eleve, creneau.id]
      );
      console.log('  Reservation:', r.eleve, '->', r.type);
    }
  }
  console.log('OK Reservations (4)');

  // ── PAIEMENTS ───────────────────────────────────────────────────────────────
  const paies = [
    { id:'ELV001AA', m:10000, t:1 },
    { id:'ELV001AA', m:8000,  t:2 },
    { id:'ELV001AA', m:8000,  t:3 },
    { id:'ELV002BB', m:10000, t:1 },
    { id:'ELV002BB', m:8000,  t:2 },
    { id:'ELV003CC', m:10000, t:1 },
    { id:'ELV004DD', m:10000, t:1 },
    { id:'ELV004DD', m:8000,  t:2 },
    { id:'ELV005EE', m:26000, t:null },
  ];
  for (const p of paies) {
    await pool.query(
      `INSERT INTO paiement (montant,mode_p,statut,type_p,date_p,num_tranche,id_eleve)
       VALUES($1,'en_ligne','en_attente',$2,CURRENT_DATE,$3,$4)`,
      [p.m, p.t ? 'tranche' : 'complet', p.t, p.id]
    );
  }
  console.log('OK Paiements (9)');

  // ── EXAMENS + RÉSULTATS ─────────────────────────────────────────────────────
  const examens = [
    { eleve:'ELV001AA', type:'code',     date:'2026-04-15', lieu:'Centre Medouha Tizi-Ouzou', reussi:true  },
    { eleve:'ELV001AA', type:'creneau',  date:'2026-05-10', lieu:'Centre Medouha Tizi-Ouzou', reussi:true  },
    { eleve:'ELV001AA', type:'conduite', date:'2026-06-20', lieu:'Centre Medouha Tizi-Ouzou', reussi:null  },
    { eleve:'ELV002BB', type:'code',     date:'2026-04-20', lieu:'Centre Medouha Tizi-Ouzou', reussi:true  },
    { eleve:'ELV002BB', type:'creneau',  date:'2026-05-15', lieu:'Centre Medouha Tizi-Ouzou', reussi:false },
    { eleve:'ELV003CC', type:'code',     date:'2026-05-05', lieu:'Centre Medouha Tizi-Ouzou', reussi:false },
    { eleve:'ELV004DD', type:'creneau',  date:'2026-05-20', lieu:'Centre Medouha Tizi-Ouzou', reussi:true  },
  ];
  for (const ex of examens) {
    const r = await pool.query(
      `INSERT INTO examen (date_exam,type_examen,lieu,id_eleve) VALUES($1,$2,$3,$4) RETURNING id_examen`,
      [ex.date, ex.type, ex.lieu, ex.eleve]
    );
    if (ex.reussi !== null) {
      await pool.query(`INSERT INTO resultat_examen (reussi,id_exam) VALUES($1,$2)`, [ex.reussi, r.rows[0].id_examen]);
    }
    console.log('  Examen:', ex.eleve, ex.type, ex.reussi === null ? '(en attente)' : ex.reussi ? 'REUSSI' : 'ECHOUE');
  }
  console.log('OK Examens+Resultats (7)');

  // ── NOTIFICATIONS ────────────────────────────────────────────────────────────
  const notifs = [
    { msg:'Votre dossier a ete valide. Vous pouvez commencer les cours de code.', eleves:['ELV001AA','ELV002BB','ELV003CC','ELV004DD','ELV005EE'] },
    { msg:'Rappel : votre examen de code est prevu. Preparez-vous bien !', eleves:['ELV001AA','ELV002BB','ELV003CC'] },
    { msg:'Felicitations ! Vous avez reussi le code. Vous pouvez reserver vos creneaux.', eleves:['ELV001AA','ELV002BB','ELV004DD'] },
    { msg:'Votre reservation de creneau a bien ete enregistree.', eleves:['ELV002BB','ELV003CC','ELV004DD'] },
    { msg:'Nouveau creneau de conduite disponible le 10 juin. Reservez vite !', eleves:['ELV001AA','ELV002BB'] },
  ];
  for (const n of notifs) {
    const r = await pool.query(
      `INSERT INTO notification (le_message,date_envoi,id_admin) VALUES($1,CURRENT_DATE,'ADMFECP') RETURNING id_notification`,
      [n.msg]
    );
    const id = r.rows[0].id_notification;
    for (const e of n.eleves) {
      await pool.query(`INSERT INTO notification_eleve VALUES($1,$2) ON CONFLICT DO NOTHING`, [id, e]);
    }
  }
  console.log('OK Notifications (5)');

  // ── PROPOSITIONS EXAMEN ──────────────────────────────────────────────────────
  const props = [
    { eleve:'ELV002BB', mon:'MONA1B2', type:'creneau'  },
    { eleve:'ELV003CC', mon:'MONC3D4', type:'code'     },
    { eleve:'ELV004DD', mon:'MONC3D4', type:'conduite' },
  ];
  for (const p of props) {
    await pool.query(
      `INSERT INTO proposition_examen (id_eleve,id_moniteur,type_examen,date_proposition,statut)
       VALUES($1,$2,$3,NOW(),'en_attente')`,
      [p.eleve, p.mon, p.type]
    );
    console.log('  Proposition:', p.eleve, p.type);
  }
  console.log('OK Propositions (3)');

  // ── QUIZ — 5 questions supplémentaires ──────────────────────────────────────
  const qSupp = [
    { e:'Que signifie un feu orange fixe ?',                      c1:'Arret si possible',    c2:'Accelerer',         c3:'Passer normalement',       c4:'Priorite a droite',      b:'Arret si possible' },
    { e:'Le port du casque est obligatoire pour ?',               c1:'Voitures',             c2:'Velos',             c3:'Motos et cyclomoteurs',    c4:'Camions',                b:'Motos et cyclomoteurs' },
    { e:'Que signifie une ligne jaune continue ?',                c1:'Voie bus',             c2:'Interdiction stationner', c3:'Interdiction changer file', c4:'Zone scolaire',   b:'Interdiction stationner' },
    { e:'Sur autoroute par beau temps, vitesse maximale ?',       c1:'100 km/h',             c2:'130 km/h',          c3:'110 km/h',                 c4:'120 km/h',               b:'120 km/h' },
    { e:'Un pietonhors passage cloute a-t-il priorite ?',         c1:'Oui toujours',         c2:'Non jamais',        c3:'Selon la vitesse',         c4:'Oui de nuit seulement',  b:'Non jamais' },
  ];
  for (const q of qSupp) {
    await pool.query(
      `INSERT INTO quiz (ennonce,choix1,choix2,choix3,choix4,bonne_reponse) VALUES($1,$2,$3,$4,$5,$6)`,
      [q.e, q.c1, q.c2, q.c3, q.c4, q.b]
    );
  }
  console.log('OK Quiz +5 (total 20)');

  // ── RÉSUMÉ ───────────────────────────────────────────────────────────────────
  console.log('\n===== RESUME BASE DE DONNEES =====');
  const tables = ['administrateur','moniteur','eleve','voiture','cours','creneau','choisir_creneau','paiement','examen','resultat_examen','quiz','notification','notification_eleve','proposition_examen'];
  for (const t of tables) {
    const r = await pool.query('SELECT COUNT(*) FROM ' + t);
    console.log(t.padEnd(24), ': ', r.rows[0].count, 'ligne(s)');
  }

  await pool.end();
  console.log('\nSEED TERMINE !');
}

run().catch(e => {
  console.error('FATAL:', e.message, e.detail || '');
  pool.end();
});
