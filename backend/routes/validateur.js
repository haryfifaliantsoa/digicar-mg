import express from 'express';
import { protect, requireValidateurTechnique } from '../middleware/auth.js';
import { sendNotification } from './notifications.js';
import pool from '../config/db.js';

const router = express.Router();

// Obtenir les véhicules en attente de validation
router.get('/vehicules-en-attente', protect, requireValidateurTechnique, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT v.*, 
                   'En attente' as motif_constatation,
                   NULL as fichier_constatation,
                   NULL as fichier_visa
            FROM vehicule v
            WHERE v.statut_vehicule = 'en_attente_validation'
            ORDER BY v.date_creation DESC
        `);
        
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Valider une réparation
router.post('/valider-reparation/:id', protect, requireValidateurTechnique, async (req, res) => {
    try {
        const { id } = req.params;
        const { commentaire_validation } = req.body;
        
        // Récupérer les infos du véhicule pour la notification
        const vehicleInfo = await pool.query('SELECT * FROM vehicule WHERE id = $1', [id]);
        
        // Envoyer la notification à tous les administrateurs
        const adminsQuery = await pool.query(
            'SELECT id FROM administrateur WHERE role = $1', 
            ['administrateur']
        );
        
        for (const admin of adminsQuery.rows) {
            const titre = '✅ Réparation Validée';
            const message = `Le véhicule ${vehicleInfo.rows[0].marque} ${vehicleInfo.rows[0].modele} (${vehicleInfo.rows[0].numero_chassis}) a été validé par ${req.administrateur.nom_admin}.`;
            
            await sendNotification(req.administrateur.id, admin.id, 'validation_reparation', titre, message, id);
        }
        
        // Mettre à jour le statut du véhicule
        await pool.query(`
            UPDATE vehicule 
            SET statut_vehicule = 'operationnel',
                date_validation = CURRENT_TIMESTAMP
            WHERE id = $1
        `, [id]);
        
        // Ajouter une entrée dans l'historique des validations
        await pool.query(`
            INSERT INTO historique_validation (id_vehicule, id_validateur, action, commentaire, date_action)
            VALUES ($1, $2, 'validation_reparation', $3, CURRENT_TIMESTAMP)
        `, [id, req.administrateur.id, commentaire_validation]);
        
        res.json({ message: 'Réparation validée avec succès' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Rejeter une réparation
router.post('/rejeter-reparation/:id', protect, requireValidateurTechnique, async (req, res) => {
    try {
        const { id } = req.params;
        const { motif_rejet, commentaire_validation } = req.body;
        
        // Récupérer les infos du véhicule pour la notification
        const vehicleInfo = await pool.query('SELECT * FROM vehicule WHERE id = $1', [id]);
        
        // Envoyer la notification à tous les administrateurs
        const adminsQuery = await pool.query(
            'SELECT id FROM administrateur WHERE role = $1', 
            ['administrateur']
        );
        
        for (const admin of adminsQuery.rows) {
            const titre = '❌ Réparation Rejetée';
            const message = `Le véhicule ${vehicleInfo.rows[0].marque} ${vehicleInfo.rows[0].modele} (${vehicleInfo.rows[0].numero_chassis}) a été rejeté par ${req.administrateur.nom_admin}. Motif: ${motif_rejet}`;
            
            await sendNotification(req.administrateur.id, admin.id, 'rejet_reparation', titre, message, id);
        }
        
        // Mettre à jour le statut du véhicule
        await pool.query(`
            UPDATE vehicule 
            SET statut_vehicule = 'repare_rejet',
                motif_rejet = $1,
                date_rejet = CURRENT_TIMESTAMP
            WHERE id = $2
        `, [motif_rejet, id]);
        
        // Ajouter une entrée dans l'historique des validations
        await pool.query(`
            INSERT INTO historique_validation (id_vehicule, id_validateur, action, commentaire, date_action)
            VALUES ($1, $2, 'rejet_reparation', $3, CURRENT_TIMESTAMP)
        `, [id, req.administrateur.id, commentaire_validation]);
        
        res.json({ message: 'Réparation rejetée' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Obtenir l'historique des validations
router.get('/historique-validations', protect, requireValidateurTechnique, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT hv.*, v.numero_chassis, v.marque, v.modele, a.nom_admin as validateur_nom
            FROM historique_validation hv
            JOIN vehicule v ON hv.id_vehicule = v.id
            JOIN administrateur a ON hv.id_validateur = a.id
            WHERE hv.id_validateur = $1
            ORDER BY hv.date_action DESC
        `, [req.administrateur.id]);
        
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

export default router;
