-- Vérifier si la colonne role existe
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'administrateur' AND column_name = 'role';

-- Si la colonne n'existe pas, ajoutez-la :
ALTER TABLE administrateur ADD COLUMN role VARCHAR(20) DEFAULT 'administrateur';

-- Mettre à jour les utilisateurs existants
UPDATE administrateur SET role = 'administrateur' WHERE role IS NULL;

-- Vérifier vos validateurs
SELECT id, nom_admin, email_admin, role FROM administrateur WHERE role = 'validateur_technique';
