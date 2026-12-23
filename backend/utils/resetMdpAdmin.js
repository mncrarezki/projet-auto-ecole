const bcrypt = require('bcrypt');
const client = require('../config/db');

async function reset() {
    const id_admin     = 'ADM01';
    const nouveau_mdp  = 'Admin1234!';
    const hash         = await bcrypt.hash(nouveau_mdp, 10);

    await client.query(
        `UPDATE administrateur SET mot_de_passe = $1 WHERE id_admin = $2`,
        [hash, id_admin]
    );

    // Supprimer aussi le compte A_admin qui est inutile
    await client.query(`DELETE FROM administrateur WHERE id_admin = 'A_admin'`);

    console.log('✅ Mot de passe réinitialisé !');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('   Identifiant  : ADM01');
    console.log('   Mot de passe : Admin1234!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
}

reset().catch(err => {
    console.error('❌ Erreur :', err.message);
    process.exit(1);
});
