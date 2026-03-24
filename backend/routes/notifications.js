import express from 'express';
import { protect } from '../middleware/auth.js';
import pool from '../config/db.js';

const router = express.Router();

// Envoyer une notification
const sendNotification = async (id_emetteur, id_recepteur, type_notification, titre, message, id_vehicule = null) => {
    await pool.query(`
        INSERT INTO notifications (id_emetteur, id_recepteur, type_notification, titre, message, id_vehicule)
        VALUES ($1, $2, $3, $4, $5)
    `, [id_emetteur, id_recepteur, type_notification, titre, message, id_vehicule]);
};

// Obtenir les notifications de l'utilisateur connecté
router.get('/', protect, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT n.*, 
                   e.nom_admin as emetteur_nom, 
                   e.role as emetteur_role,
                   v.numero_chassis,
                   v.marque,
                   v.modele
            FROM notifications n
            LEFT JOIN administrateur e ON n.id_emetteur = e.id
            LEFT JOIN vehicule v ON n.id_vehicule = v.id
            WHERE n.id_recepteur = $1
            ORDER BY n.date_creation DESC
            LIMIT 50
        `, [req.administrateur.id]);
        
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Marquer une notification comme lue
router.put('/:id/lue', protect, async (req, res) => {
    try {
        const { id } = req.params;
        
        await pool.query(`
            UPDATE notifications 
            SET lue = TRUE 
            WHERE id = $1 AND id_recepteur = $2
        `, [id, req.administrateur.id]);
        
        res.json({ message: 'Notification marquée comme lue' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Compter les notifications non lues
router.get('/non-lues', protect, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT COUNT(*) as count
            FROM notifications 
            WHERE id_recepteur = $1 AND lue = FALSE
        `, [req.administrateur.id]);
        
        res.json({ count: parseInt(result.rows[0].count) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Exporter la fonction pour utilisation dans d'autres routes
export { sendNotification };
export default router;
