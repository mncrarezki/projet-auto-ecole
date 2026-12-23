const { Pool } = require('pg');

const client = new Pool({
    host     : process.env.DB_HOST     || 'localhost',
    user     : process.env.DB_USER     || 'postgres',
    port     : process.env.DB_PORT     || 5432,
    password : process.env.DB_PASSWORD || 'nadine',
    database : process.env.DB_NAME     || 'pfe'
});

client.connect()
    .then(() => console.log('✅ Connecté à PostgreSQL'))
    .catch(err => console.error('❌ Erreur connexion BDD :', err.message));

module.exports = client;
