require('dotenv').config();
const nodemailer = require('nodemailer');

async function tester() {
    console.log('📧 Configuration email :');
    console.log('   Host     :', process.env.EMAIL_HOST);
    console.log('   Port     :', process.env.EMAIL_PORT);
    console.log('   Email    :', process.env.EMAIL);
    console.log('   Password :', process.env.EMAIL_PASSWORD ? '✅ défini (' + process.env.EMAIL_PASSWORD.substring(0,8) + '...)' : '❌ manquant');

    const transporter = nodemailer.createTransport({
        host   : process.env.EMAIL_HOST,
        port   : parseInt(process.env.EMAIL_PORT) || 587,
        secure : false,
        auth   : {
            user : process.env.EMAIL,
            pass : process.env.EMAIL_PASSWORD
        }
    });

    try {
        await transporter.verify();
        console.log('✅ Connexion au serveur mail réussie !');

        await transporter.sendMail({
            from    : process.env.EMAIL_FROM || process.env.EMAIL,
            to      : process.env.EMAIL_FROM || process.env.EMAIL,
            subject : 'Test email — Auto-École Permis',
            html    : `<h2>✅ Test réussi !</h2>
                       <p>La configuration email fonctionne correctement.</p>
                       <p>Identifiant test : <b>ELVTEST</b></p>`
        });

        const dest = process.env.EMAIL_FROM || process.env.EMAIL;
        console.log('✅ Email de test envoyé à :', dest);
        console.log('   Vérifiez votre boîte de réception (et les spams)');
    } catch (err) {
        console.error('❌ Erreur :', err.message);
    }

    process.exit(0);
}

tester();
