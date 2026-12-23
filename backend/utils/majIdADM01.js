const client         = require('../config/db');
const { generateId } = require('./generateId');

async function maj() {
    // Voir tous les admins existants
    const tous = await client.query(`SELECT id_admin, nom FROM administrateur`);
    console.log('Admins existants :');
    tous.rows.forEach(a => console.log(' -', a.id_admin, '|', a.nom));

    // Générer un nouvel ID ADMXXXX unique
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

    // Mettre à jour le compte de Nadine (nom = 'Nadine')
    const result = await client.query(
        `UPDATE administrateur SET id_admin = $1 WHERE nom = 'Nadine' RETURNING *`,
        [nouvelId]
    );

    if (result.rows.length === 0) {
        console.log('❌ Admin Nadine introuvable. Mise à jour du premier admin trouvé...');
        await client.query(
            `UPDATE administrateur SET id_admin = $1 WHERE id_admin = $2`,
            [nouvelId, tous.rows[0].id_admin]
        );
    }

    console.log('\n✅ ID mis à jour !');
    console.log('   Nouvel ID  :', nouvelId);
    console.log('   Mot de passe : Admin1234!');
    process.exit(0);
}

maj().catch(err => {
    console.error('❌ Erreur :', err.message);
    process.exit(1);
});
