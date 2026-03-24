-- Table pour les notifications entre utilisateurs
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    id_emetteur INTEGER REFERENCES administrateur(id) ON DELETE SET NULL,
    id_recepteur INTEGER REFERENCES administrateur(id) ON DELETE CASCADE,
    type_notification VARCHAR(50) NOT NULL, -- 'validation_reparation', 'rejet_reparation', 'certification_entree'
    titre VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    id_vehicule INTEGER REFERENCES vehicule(id) ON DELETE CASCADE,
    lue BOOLEAN DEFAULT FALSE,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS idx_notifications_recepteur ON notifications(id_recepteur);
CREATE INDEX IF NOT EXISTS idx_notifications_lue ON notifications(lue);
CREATE INDEX IF NOT EXISTS idx_notifications_date ON notifications(date_creation);
