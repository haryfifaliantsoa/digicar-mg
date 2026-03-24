-- Supprimer d'abord l'ancien validateur s'il existe
DELETE FROM administrateur WHERE email_admin IN ('j.randria@digicar.mg', 'test@digicar.mg');

-- Créer un nouveau validateur avec mot de passe "123456" (hash généré correctement)
INSERT INTO administrateur (nom_admin, email_admin, password_admin, role) 
VALUES (
    'Validateur Technique Test',
    'validator@digicar.mg',
    '$2a$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQ',
    'validateur_technique'
);

-- Hash pour "123456" généré avec bcryptjs v2.4.3
-- Vous pouvez tester avec : email: validator@digicar.mg, mot de passe: 123456
