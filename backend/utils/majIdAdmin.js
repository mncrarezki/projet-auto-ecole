const client         = require('../config/db');
const { generateId } = require('./generateId');

async function majIdAdmin() {
    // Générer un nouvel ID unique
    let nouvelId;
    let idExiste = true;

    while (idExiste) {
        nouvelId = generateId('ADM');
        const check = await client.query(
            `SELECT id_admin FROM administrateur WHERE id_admin = $1`,
            [nouvelId]
        );
        idExiste = check.rows.length > 0;
    }

    await client.query(
        `UPDATE administrateur SET id_admin = $1 WHERE id_admin = 'A_admin'`,
        [nouvelId]
    );

    console.log('✅ ID mis à jour !');
    console.log('   Ancien ID : A_admin');
    console.log('   Nouvel ID :', nouvelId);
    console.log('   Mot de passe inchangé : Admin1234!');
    process.exit(0);
}

majIdAdmin().catch(err => {
    console.error('❌ Erreur :', err.message);
    process.exit(1);
});
