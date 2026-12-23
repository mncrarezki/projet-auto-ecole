require('dotenv').config();
const express  = require("express");
const cors     = require("cors");
const bcrypt   = require("bcrypt");
const port     = process.env.PORT || 5000;
const app      = express();

app.use(cors());
app.use(express.json());

// Servir les fichiers uploadés (documents d'inscription)
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const eleve    = require("./routes/eleve");
const admin    = require("./routes/admin");
const moniteur = require("./routes/moniteur");
const quiz     = require("./routes/quiz");
const client   = require("./config/db");
const { envoyerMdpReinitialise } = require("./services/serviceMail");

app.use("/eleves",    eleve);
app.use("/admin",     admin);
app.use("/moniteurs", moniteur);
app.use("/quizs",     quiz);

// ── Mot de passe oublié (sans token) ────────────────────────────────────────
app.post("/reinitialiser-mdp", async (req, res) => {
    try {
        const { identifiant, email, role } = req.body;
        if (!identifiant || !email || !role) {
            return res.status(400).json({ message: "Identifiant, email et rôle obligatoires" });
        }

        let row = null;
        let prenom = '';

        if (role === 'eleve') {
            const r = await client.query(
                "SELECT id_eleve AS id, prenom, email FROM eleve WHERE id_eleve=$1 AND email=$2",
                [identifiant, email]
            );
            row = r.rows[0];
        } else if (role === 'admin') {
            const r = await client.query(
                "SELECT id_admin AS id, prenom, email FROM administrateur WHERE id_admin=$1 AND email=$2",
                [identifiant, email]
            );
            row = r.rows[0];
        } else if (role === 'moniteur') {
            const r = await client.query(
                "SELECT id_moniteur AS id, prenom, email FROM moniteur WHERE id_moniteur=$1 AND email=$2",
                [identifiant, email]
            );
            row = r.rows[0];
        } else {
            return res.status(400).json({ message: "Rôle invalide" });
        }

        if (!row) {
            return res.status(404).json({ message: "Aucun compte trouvé avec cet identifiant et cet email" });
        }

        // Générer un mot de passe temporaire valide (règles : 8+ chars, maj, chiffre, spécial)
        const chars   = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz';
        const chiffres = '23456789';
        const speciaux = '@#!$';
        let mdpTemp = '';
        mdpTemp += chars[Math.floor(Math.random() * chars.length)].toUpperCase();
        mdpTemp += chars.slice(26)[Math.floor(Math.random() * (chars.length - 26))];
        mdpTemp += chiffres[Math.floor(Math.random() * chiffres.length)];
        mdpTemp += chiffres[Math.floor(Math.random() * chiffres.length)];
        mdpTemp += speciaux[Math.floor(Math.random() * speciaux.length)];
        for (let i = 0; i < 4; i++) mdpTemp += chars[Math.floor(Math.random() * chars.length)];
        // Mélanger
        mdpTemp = mdpTemp.split('').sort(() => Math.random() - 0.5).join('');
        // S'assurer qu'il a encore une majuscule après mélange
        if (!/[A-Z]/.test(mdpTemp)) mdpTemp = mdpTemp.charAt(0).toUpperCase() + mdpTemp.slice(1);

        const hash = await bcrypt.hash(mdpTemp, 10);

        // Mettre à jour en base
        if (role === 'eleve')    await client.query("UPDATE eleve          SET mot_de_passe=$1 WHERE id_eleve=$2",   [hash, identifiant]);
        if (role === 'admin')    await client.query("UPDATE administrateur SET mot_de_passe=$1 WHERE id_admin=$2",   [hash, identifiant]);
        if (role === 'moniteur') await client.query("UPDATE moniteur       SET mot_de_passe=$1 WHERE id_moniteur=$2",[hash, identifiant]);

        // Envoyer l'email
        try {
            await envoyerMdpReinitialise(email, row.prenom || identifiant, mdpTemp);
            return res.status(200).json({ message: "Un nouveau mot de passe a été envoyé à votre adresse email." });
        } catch (mailErr) {
            console.error("Email non envoyé :", mailErr.message);
            // Email non configuré → retourner le mdp directement (mode développement)
            return res.status(200).json({
                message    : "Mot de passe réinitialisé avec succès.",
                mdp_temp   : mdpTemp,
                info       : "Email non envoyé (SMTP non configuré) — voici votre mot de passe temporaire"
            });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
});

app.listen(port, () => {
    console.log("Serveur est en ligne sur port " + port);
});
