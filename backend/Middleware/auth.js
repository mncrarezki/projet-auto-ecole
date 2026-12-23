const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'permis_secret_2026';

const genererToken = (payload) => {
    return jwt.sign(payload, SECRET, { expiresIn: '24h' });
};

const verifierToken = (req, res, next) => {
    const header = req.headers['authorization'];

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Token manquant' });
    }

    const token = header.split(' ')[1];

    try {
        req.user = jwt.verify(token, SECRET);
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Token invalide ou expiré' });
    }
};

const roleAdmin = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Accès réservé aux administrateurs' });
    }
    next();
};

const roleMoniteur = (req, res, next) => {
    if (req.user?.role !== 'moniteur') {
        return res.status(403).json({ message: 'Accès réservé aux moniteurs' });
    }
    next();
};

const roleEleve = (req, res, next) => {
    if (req.user?.role !== 'eleve') {
        return res.status(403).json({ message: 'Accès réservé aux élèves' });
    }
    next();
};

module.exports = { genererToken, verifierToken, roleAdmin, roleMoniteur, roleEleve };
