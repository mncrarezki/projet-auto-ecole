require('dotenv').config();
const client = require('../config/db');

async function creer() {
    await client.query(`
        CREATE TABLE IF NOT EXISTS proposition_examen (
            id               SERIAL PRIMARY KEY,
            id_eleve         VARCHAR(20) REFERENCES eleve(id_eleve),
            id_moniteur      VARCHAR(20) REFERENCES moniteur(id_moniteur),
            type_examen      VARCHAR(20) NOT NULL,
            date_proposition TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            statut           VARCHAR(20) DEFAULT 'en_attente'
        )
    `);
    console.log('✅ Table proposition_examen créée !');
    process.exit(0);
}

creer().catch(err => { console.error('❌', err.message); process.exit(1); });
