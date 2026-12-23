// Utilitaire pour créer un compte moniteur manuellement
// Usage : node utils/creerMoniteur.js

const bcrypt         = require('bcrypt');
const client         = require('../config/db');
const { generateId } = require('./generateId');
const readline       = require('readline');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const q  = (txt) => new Promise(res => rl.question(txt, res));

async function creerMoniteur() {
    const nom        = await q('Nom        : ');
    const prenom     = await q('Prénom     : ');
    const email      = await q('Email      : ');
    const num_tel    = await q('Téléphone  : ');
    const num_permis = await q('N° permis  : ');
    const mdp        = await q('Mot de passe (défaut: Moniteur1234!) : ') || 'Moniteur1234!';
    rl.close();

    // Générer un ID unique MON + 4 caractères
    let id_moniteur;
    let idExiste = true;
    while (idExiste) {
        id_moniteur = generateId('MON');
        const check = await client.query(
            `SELECT id_moniteur FROM moniteur WHERE id_moniteur = $1`,
            [id_moniteur]
        );
        idExiste = check.rows.length > 0;
    }

    const hash = await bcrypt.hash(mdp, 10);

    await client.query(`
        INSERT INTO moniteur (id_moniteur, nom, prenom, email, num_tel, num_permis, mot_de_passe)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [id_moniteur, nom, prenom, email, num_tel, num_permis, hash]);

    console.log('\n✅ Compte moniteur créé !');
    console.log('   Identifiant  :', id_moniteur);
    console.log('   Mot de passe :', mdp);
    process.exit(0);
}

creerMoniteur().catch(err => {
    console.error('❌ Erreur :', err.message);
    process.exit(1);
});
