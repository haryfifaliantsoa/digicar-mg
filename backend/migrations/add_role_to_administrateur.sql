-- Migration pour ajouter le rôle de Validateur Technique
-- Exécuter ce script dans votre base de données PostgreSQL

-- Étape 1: Ajouter la colonne rôle à la table administrateur
ALTER TABLE administrateur 
ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'administrateur';

-- Étape 2: Mettre à jour les administrateurs existants
UPDATE administrateur 
SET role = 'administrateur' 
WHERE role IS NULL;

-- Étape 3: Créer un index pour optimiser les requêtes par rôle
CREATE INDEX IF NOT EXISTS idx_administrateur_role ON administrateur(role);

-- Étape 4: Insérer un utilisateur Validateur Technique par défaut (optionnel)
-- Mot de passe: validator123 (hashé avec bcrypt)
INSERT INTO administrateur (nom_admin, email_admin, password_admin, role) 
VALUES (
    'Validateur Technique',
    'validator@digicar.mg',
    '$2a$10$CwTycUXWue0Thq9StjUM0uJ6QGwFUvKyRHGDbe.xjjQkVhv8UKRWC',
    'validateur_technique'
) ON CONFLICT (email_admin) DO NOTHING;

-- Étape 5: Vérification
SELECT * FROM administrateur;
