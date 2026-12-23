-- Table des propositions d'élèves pour les examens
-- À exécuter une seule fois dans PostgreSQL

CREATE TABLE IF NOT EXISTS proposition_examen (
    id               SERIAL PRIMARY KEY,
    id_eleve         VARCHAR NOT NULL REFERENCES eleve(id_eleve)    ON DELETE CASCADE,
    id_moniteur      VARCHAR NOT NULL REFERENCES moniteur(id_moniteur) ON DELETE CASCADE,
    type_examen      VARCHAR NOT NULL,
    date_proposition TIMESTAMP DEFAULT NOW(),
    statut           VARCHAR NOT NULL DEFAULT 'en_attente'
        CHECK (statut IN ('en_attente', 'affecte', 'refuse'))
);
