-- Vérifier le mot de passe stocké
SELECT id, nom_admin, email_admin, role, 
       LEFT(password_admin, 20) as password_preview
FROM administrateur 
WHERE email_admin = 'j.randria@digicar.mg';

-- Mettre à jour avec un nouveau hash correct pour "validator123"
UPDATE administrateur 
SET password_admin = '$2a$10$CwTycUXWue0Thq9StjUM0uJ6QGwFUvKyRHGDbe.xjjQkVhv8UKRWC'
WHERE email_admin = 'j.randria@digicar.mg';

-- Ou créer un nouveau validateur avec mot de passe "test123"
INSERT INTO administrateur (nom_admin, email_admin, password_admin, role) 
VALUES (
    'Test Validateur',
    'test@digicar.mg',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'validateur_technique'
) ON CONFLICT (email_admin) DO NOTHING;
