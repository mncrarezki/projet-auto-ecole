const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host   : process.env.EMAIL_HOST   || 'smtp.gmail.com',
    port   : process.env.EMAIL_PORT   || 587,
    secure : false,
    auth   : {
        user : process.env.EMAIL,
        pass : process.env.EMAIL_PASSWORD
    }
});

const envoyerIdEleve = async (email, prenom, id_eleve) => {

    await transporter.sendMail({
        from    : `"Auto-École Permis" <${process.env.EMAIL_FROM || process.env.EMAIL}>`,
        to      : email,
        subject : "✅ Votre inscription a été validée — Votre identifiant",
        html    : `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;">

            <!-- En-tête -->
            <div style="background:#3d5a47;padding:28px 32px;text-align:center;">
                <h1 style="color:#ffffff;margin:0;font-size:22px;letter-spacing:1px;">Permis</h1>
                <p style="color:rgba(255,255,255,0.7);margin:6px 0 0;font-size:13px;">Plateforme de gestion d'auto-école</p>
            </div>

            <!-- Corps -->
            <div style="padding:32px;">
                <h2 style="color:#3d5a47;margin-top:0;">Bonjour ${prenom} 👋</h2>
                <p style="color:#444;line-height:1.6;">
                    Nous avons le plaisir de vous informer que votre dossier d'inscription a été
                    <strong style="color:#3d5a47;">validé par l'administrateur</strong>.
                </p>
                <p style="color:#444;line-height:1.6;">
                    Voici votre identifiant pour vous connecter à votre espace élève :
                </p>

                <!-- ID mis en valeur -->
                <div style="background:#f0f5f2;border:2px solid #3d5a47;border-radius:8px;padding:18px;text-align:center;margin:24px 0;">
                    <p style="margin:0 0 6px;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:1px;">Votre identifiant</p>
                    <p style="margin:0;font-size:28px;font-weight:bold;color:#3d5a47;letter-spacing:4px;">${id_eleve}</p>
                </div>

                <p style="color:#444;line-height:1.6;">
                    Rendez-vous sur la plateforme et utilisez cet identifiant avec le mot de passe
                    que vous avez choisi lors de votre inscription.
                </p>

                <a href="http://localhost:3000/login.html"
                   style="display:inline-block;background:#3d5a47;color:#fff;text-decoration:none;padding:12px 28px;border-radius:6px;font-size:15px;margin-top:8px;">
                    Se connecter →
                </a>
            </div>

            <!-- Pied de page -->
            <div style="background:#f7f7f7;padding:16px 32px;text-align:center;border-top:1px solid #e0e0e0;">
                <p style="margin:0;font-size:12px;color:#aaa;">© 2026 Permis — Tizi-Ouzou · Ne pas répondre à cet email</p>
            </div>
        </div>`
    });
};

const envoyerIdMoniteur = async (email, prenom, id_moniteur) => {

    await transporter.sendMail({
        from    : `"Auto-École Permis" <${process.env.EMAIL_FROM || process.env.EMAIL}>`,
        to      : email,
        subject : "✅ Votre compte moniteur a été créé — Votre identifiant",
        html    : `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;">

            <!-- En-tête -->
            <div style="background:#3d5a47;padding:28px 32px;text-align:center;">
                <h1 style="color:#ffffff;margin:0;font-size:22px;letter-spacing:1px;">Permis</h1>
                <p style="color:rgba(255,255,255,0.7);margin:6px 0 0;font-size:13px;">Plateforme de gestion d'auto-école</p>
            </div>

            <!-- Corps -->
            <div style="padding:32px;">
                <h2 style="color:#3d5a47;margin-top:0;">Bonjour ${prenom} 👋</h2>
                <p style="color:#444;line-height:1.6;">
                    Votre compte moniteur a été <strong style="color:#3d5a47;">créé avec succès</strong>
                    par l'administrateur de l'auto-école.
                </p>
                <p style="color:#444;line-height:1.6;">
                    Voici votre identifiant pour vous connecter à votre espace moniteur :
                </p>

                <!-- ID mis en valeur -->
                <div style="background:#f0f5f2;border:2px solid #3d5a47;border-radius:8px;padding:18px;text-align:center;margin:24px 0;">
                    <p style="margin:0 0 6px;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:1px;">Votre identifiant</p>
                    <p style="margin:0;font-size:28px;font-weight:bold;color:#3d5a47;letter-spacing:4px;">${id_moniteur}</p>
                </div>

                <p style="color:#444;line-height:1.6;">
                    Rendez-vous sur la plateforme et utilisez cet identifiant avec le mot de passe
                    défini lors de la création de votre compte.
                </p>

                <a href="http://localhost:3000/login.html"
                   style="display:inline-block;background:#3d5a47;color:#fff;text-decoration:none;padding:12px 28px;border-radius:6px;font-size:15px;margin-top:8px;">
                    Se connecter →
                </a>
            </div>

            <!-- Pied de page -->
            <div style="background:#f7f7f7;padding:16px 32px;text-align:center;border-top:1px solid #e0e0e0;">
                <p style="margin:0;font-size:12px;color:#aaa;">© 2026 Permis — Tizi-Ouzou · Ne pas répondre à cet email</p>
            </div>
        </div>`
    });
};

const envoyerMdpReinitialise = async (email, prenom, nouveauMdp) => {
    await transporter.sendMail({
        from    : `"Auto-École Permis" <${process.env.EMAIL_FROM || process.env.EMAIL}>`,
        to      : email,
        subject : "🔑 Réinitialisation de votre mot de passe",
        html    : `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;">
            <div style="background:#3d5a47;padding:28px 32px;text-align:center;">
                <h1 style="color:#ffffff;margin:0;font-size:22px;letter-spacing:1px;">Permis</h1>
                <p style="color:rgba(255,255,255,0.7);margin:6px 0 0;font-size:13px;">Plateforme de gestion d'auto-école</p>
            </div>
            <div style="padding:32px;">
                <h2 style="color:#3d5a47;margin-top:0;">Bonjour ${prenom} 👋</h2>
                <p style="color:#444;line-height:1.6;">
                    Vous avez demandé la réinitialisation de votre mot de passe.
                    Voici votre nouveau mot de passe temporaire :
                </p>
                <div style="background:#f0f5f2;border:2px solid #3d5a47;border-radius:8px;padding:18px;text-align:center;margin:24px 0;">
                    <p style="margin:0 0 6px;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:1px;">Nouveau mot de passe</p>
                    <p style="margin:0;font-size:22px;font-weight:bold;color:#3d5a47;letter-spacing:3px;">${nouveauMdp}</p>
                </div>
                <p style="color:#e74c3c;font-size:13px;">⚠️ Connectez-vous immédiatement et changez ce mot de passe depuis votre profil.</p>
                <a href="http://localhost:3000/login.html"
                   style="display:inline-block;background:#3d5a47;color:#fff;text-decoration:none;padding:12px 28px;border-radius:6px;font-size:15px;margin-top:8px;">
                    Se connecter →
                </a>
            </div>
            <div style="background:#f7f7f7;padding:16px 32px;text-align:center;border-top:1px solid #e0e0e0;">
                <p style="margin:0;font-size:12px;color:#aaa;">© 2026 Permis — Tizi-Ouzou · Ne pas répondre à cet email</p>
            </div>
        </div>`
    });
};

module.exports = {
    envoyerIdEleve,
    envoyerIdMoniteur,
    envoyerMdpReinitialise
};