const { body, validationResult } = require('express-validator');

const validateInscription = [

    // Nom
    body('nom')
        .notEmpty()
        .withMessage('Le nom est obligatoire')
        .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
        .withMessage('Le nom doit contenir uniquement des lettres')
        .isLength({ min: 2, max: 30 })
        .withMessage('Le nom doit avoir entre 2 et 30 caractères'),
//Prenom
    body('prenom')
        .notEmpty()
        .withMessage('Le nom est obligatoire')
        .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
        .withMessage('Le nom doit contenir uniquement des lettres')
        .isLength({ min: 2, max: 30 })
        .withMessage('Le nom doit avoir entre 2 et 30 caractères'),


    // Email
    body('email')
        .notEmpty()
        .withMessage('Email obligatoire')
        .isEmail()
        .withMessage('Format email invalide')
        .normalizeEmail(),

    // Mot de passe
    body('mot_de_passe')
        .notEmpty()
        .withMessage('Mot de passe obligatoire')
        .isLength({ min: 8 })
        .withMessage('Minimum 8 caractères')
        .matches(/[A-Z]/)
        .withMessage('Au moins une majuscule')
        .matches(/[0-9]/)
        .withMessage('Au moins un chiffre')
        .matches(/[!@#$%^&*(),.?":{}|<>_\-\\[\]/+=~`]/)
        .withMessage('Au moins un caractère spécial'),

    // Téléphone algérien
    body('num_tel')
        .notEmpty()
        .withMessage('Téléphone obligatoire')
        .matches(/^(05|06|07)[0-9]{8}$/)
        .withMessage('Format invalide ex: 0555123456'),

    // Numéro carte identité
    body('num_carte')
        .notEmpty()
        .withMessage('Numéro carte identité obligatoire')
        .matches(/^[0-9]{18}$/)
        .withMessage('La carte identité doit avoir 18 chiffres'),
    //validationResult est importer du package express 

    // Vérifier les erreurs
    (req, res, next) => {
        //req est envoyer par  le frontend et sera utilisé par validationResult 
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                errors: errors.array()
            });
        }
        next();
    }
];

// Middleware/validationdonnee_eleve.js

const validateModification = [

    // Nom 
    body('nom')
        .optional()
        .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
        .withMessage('Le nom doit contenir uniquement des lettres')
        .isLength({ min: 2, max: 30 })
        .withMessage('Le nom doit avoir entre 2 et 30 caractères'),

    // Prenom
    body('prenom')
        .optional()
        .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
        .withMessage('Le prénom doit contenir uniquement des lettres')
        .isLength({ min: 2, max: 30 })
        .withMessage('Le prénom doit avoir entre 2 et 30 caractères'),

    // Email
    body('email')
        .optional()
        .isEmail()
        .withMessage('Format email invalide')
        .normalizeEmail(),

    // Mot de passe
    body('mot_de_passe')
        .optional()
        .isLength({ min: 8 })
        .withMessage('Minimum 8 caractères')
        .matches(/[A-Z]/)
        .withMessage('Au moins une majuscule')
        .matches(/[0-9]/)
        .withMessage('Au moins un chiffre')
        .matches(/[!@#$%^&*]/)
        .withMessage('Au moins un caractère spécial'),

    // Téléphone
    body('num_tel')
        .optional()
        .matches(/^(05|06|07)[0-9]{8}$/)
        .withMessage('Format invalide ex: 0555123456'),

    // Vérifier les erreurs
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                errors: errors.array()
            });
        }
        next();
    }
];

module.exports = { validateInscription, validateModification };
