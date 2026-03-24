-- Supprimer les anciens validateurs
DELETE FROM administrateur WHERE email_admin LIKE '%digicar.mg' AND role = 'validateur_technique';

-- Créer un validateur avec un mot de passe simple
INSERT INTO administrateur (nom_admin, email_admin, password_admin, role) 
VALUES (
    'Validateur Test',
    'validator@test.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- hash de "password"
    'validateur_technique'
);

-- Vérification
SELECT id, nom_admin, email_admin, role FROM administrateur WHERE role = 'validateur_technique';
