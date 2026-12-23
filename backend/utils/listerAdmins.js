const client = require('../config/db');

async function lister() {
    const result = await client.query(
        `SELECT id_admin, nom, email FROM administrateur`
    );
    if (result.rows.length === 0) {
        console.log('❌ Aucun admin dans la base de données.');
    } else {
        console.log('Admins trouvés :');
        result.rows.forEach(a => console.log(' -', a.id_admin, '|', a.nom, '|', a.email));
    }
    process.exit(0);
}

lister().catch(err => { console.error('Erreur :', err.message); process.exit(1); });
