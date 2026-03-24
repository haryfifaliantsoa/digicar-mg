-- Vérifier si la colonne role existe
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'administrateur' AND column_name = 'role'
    ) THEN
        ALTER TABLE administrateur ADD COLUMN role VARCHAR(20) DEFAULT 'administrateur';
        RAISE NOTICE 'Colonne role ajoutée';
    ELSE
        RAISE NOTICE 'Colonne role existe déjà';
    END IF;
END $$;

-- Mettre à jour les enregistrements sans rôle
UPDATE administrateur SET role = 'administrateur' WHERE role IS NULL;

-- Vérifier le résultat
SELECT id, nom_admin, email_admin, role FROM administrateur LIMIT 5;
