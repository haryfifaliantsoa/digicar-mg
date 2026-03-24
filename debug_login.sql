-- Vérifier si la colonne role existe
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'administrateur' AND column_name = 'role';

-- Vérifier les validateurs insérés
SELECT id, nom_admin, email_admin, role, password_admin 
FROM administrateur 
WHERE role = 'validateur_technique';

-- Vérifier la structure complète de la table
\d administrateur;
