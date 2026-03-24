-- Insérer un véhicule en attente de validation
INSERT INTO vehicule (marque, modele, numero_chassis, statut_vehicule, date_creation) 
VALUES (
    'Toyota', 'Corolla', 'ABC123456', 'en_attente_validation', CURRENT_TIMESTAMP
) ON CONFLICT (numero_chassis) DO NOTHING;

-- Vérifier que le véhicule est bien là
SELECT * FROM vehicule WHERE numero_chassis = 'ABC123456';
