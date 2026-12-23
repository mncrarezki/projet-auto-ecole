const bcrypt = require('bcrypt');
const client = require('../config/db');

async function tester() {
    const id_admin     = 'ADM01';
    const mot_de_passe = 'Admin1234!';

    // 1. Vérifier ce qui est dans la BDD
    const result = await client.query(
        `SELECT id_admin, mot_de_passe FROM administrateur WHERE id_admin = $1`,
        [id_admin]
    );

    if (result.rows.length === 0) {
        console.log('❌ Admin ADM01 introuvable dans la BDD.');
        process.exit(1);
    }

    const admin = result.rows[0];
    console.log('✅ Admin trouvé :', admin.id_admin);
    console.log('   Hash en BDD  :', admin.mot_de_passe);

    // 2. Tester le mot de passe
    const ok = await bcrypt.compare(mot_de_passe, admin.mot_de_passe);
    console.log('   Mot de passe "Admin1234!" correct :', ok ? '✅ OUI' : '❌ NON');

    if (!ok) {
        // Forcer la mise à jour du hash
        const nouveauHash = await bcrypt.hash(mot_de_passe, 10);
        await client.query(
            `UPDATE administrateur SET mot_de_passe = $1 WHERE id_admin = $2`,
            [nouveauHash, id_admin]
        );
        console.log('🔄 Hash mis à jour en BDD. Réessayez la connexion.');
    }

    process.exit(0);
}

tester().catch(err => {
    console.error('❌ Erreur :', err.message);
    process.exit(1);
});
