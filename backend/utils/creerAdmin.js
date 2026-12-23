const bcrypt      = require('bcrypt');
const client      = require('../config/db');
const { generateId } = require('./generateId');

async function creerAdmin() {
    // Générer un ID unique de type ADM + 4 caractères
    let id_admin;
    let idExiste = true;

    while (idExiste) {
        id_admin = generateId('ADM');
        const check = await client.query(
            `SELECT id_admin FROM administrateur WHERE id_admin = $1`,
            [id_admin]
        );
        idExiste = check.rows.length > 0;
    }

    const nom          = 'Administrateur';
    const email        = 'admin@permis.dz';
    const mot_de_passe = 'Admin1234!';

    const hash = await bcrypt.hash(mot_de_passe, 10);

    await client.query(`
        INSERT INTO administrateur (id_admin, nom, email, mot_de_passe)
        VALUES ($1, $2, $3, $4)
    `, [id_admin, nom, email, hash]);

    console.log('✅ Compte admin créé !');
    console.log('   Identifiant  :', id_admin);
    console.log('   Mot de passe :', mot_de_passe);
    process.exit(0);
}

creerAdmin().catch(err => {
    console.error('❌ Erreur :', err.message);
    process.exit(1);
});
