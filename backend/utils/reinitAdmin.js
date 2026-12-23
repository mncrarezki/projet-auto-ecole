const bcrypt         = require('bcrypt');
const client         = require('../config/db');
const { generateId } = require('./generateId');

async function reinitAdmin() {
    // Supprimer tous les anciens admins
    await client.query(`DELETE FROM administrateur`);
    console.log('🗑  Anciens comptes admin supprimés.');

    // Générer un ID unique ADM + 4 caractères
    const id_admin     = generateId('ADM');
    const nom          = 'Administrateur';
    const email        = 'admin@permis.dz';
    const mot_de_passe = 'Admin1234!';

    const hash = await bcrypt.hash(mot_de_passe, 10);

    await client.query(`
        INSERT INTO administrateur (id_admin, nom, email, mot_de_passe)
        VALUES ($1, $2, $3, $4)
    `, [id_admin, nom, email, hash]);

    console.log('✅ Nouveau compte admin créé !');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('   Identifiant  :', id_admin);
    console.log('   Mot de passe : Admin1234!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
}

reinitAdmin().catch(err => {
    console.error('❌ Erreur :', err.message);
    process.exit(1);
});
