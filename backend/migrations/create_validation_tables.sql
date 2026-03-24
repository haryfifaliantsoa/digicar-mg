-- Tables supplémentaires pour le système de validation
-- Exécuter après la migration add_role_to_administrateur.sql

-- Table pour l'historique des validations
CREATE TABLE IF NOT EXISTS historique_validation (
    id SERIAL PRIMARY KEY,
    id_vehicule INTEGER REFERENCES vehicule(id) ON DELETE CASCADE,
    id_validateur INTEGER REFERENCES administrateur(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL, -- 'validation_reparation', 'rejet_reparation', 'certification_entree'
    commentaire TEXT,
    date_action TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table pour les pièces jointes des constatations
CREATE TABLE IF NOT EXISTS pieces_jointes (
    id SERIAL PRIMARY KEY,
    id_vehicule INTEGER REFERENCES vehicule(id) ON DELETE CASCADE,
    type_piece VARCHAR(50) NOT NULL, -- 'constatation', 'visa_bon_commande', 'photo_etat'
    nom_fichier VARCHAR(255) NOT NULL,
    chemin_fichier VARCHAR(500) NOT NULL,
    taille_fichier INTEGER,
    date_upload TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS idx_historique_validation_vehicule ON historique_validation(id_vehicule);
CREATE INDEX IF NOT EXISTS idx_historique_validation_validateur ON historique_validation(id_validateur);
CREATE INDEX IF NOT EXISTS idx_pieces_jointes_vehicule ON pieces_jointes(id_vehicule);

-- Mettre à jour la table vehicule avec les nouveaux statuts
ALTER TABLE vehicule 
ADD COLUMN IF NOT EXISTS motif_rejet TEXT,
ADD COLUMN IF NOT EXISTS date_validation TIMESTAMP,
ADD COLUMN IF NOT EXISTS date_rejet TIMESTAMP;

-- Modifier le type de la colonne statut_vehicule pour inclure les nouveaux statuts
ALTER TABLE vehicule 
ALTER COLUMN statut_vehicule TYPE VARCHAR(50) 
USING statut_vehicule::VARCHAR(50);
