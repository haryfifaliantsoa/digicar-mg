MODELS/ VEHICULE.JS

import { pool } from "../config/db.js";

/**
 * Récupère tous les véhicules de la base de données
 * @returns {Promise<Array>} Liste des véhicules
 */
export const getAllVehicules = async () => {
    try {
        const result = await pool.query('SELECT * FROM vehicule ORDER BY date_recensement DESC');
        return result.rows;
    } catch (error) {
        console.error("Erreur lors de la récupération des véhicules:", error);
        throw error;
    }
};

/**
 * Crée un nouveau véhicule dans la base de données
 * @param {Object} vehiculeData - Les données du véhicule à créer
 * @returns {Promise<Object>} Le véhicule créé
 */
export const createVehicule = async (vehiculeData) => {
    const {
        ministere,
        direction,
        service,
        niveau_vehicule = null,
        nom_pf = null,
        prenom_pf = null,
        fonction_pf = null,
        tel_pf = null,
        email_pf = null,
        annee_vehicule,
        code_soa = null,
        matricule_user = null,
        im_vehicule,
        marque_vehicule,
        type_vehicule,
        genre_vehicule,
        source_energie,
        vin_vehicule,
        categorie,
        annee_circulation,
        etat_general,
        dispo_carte_grise,
        date_recensement = new Date()
    } = vehiculeData;

    try {
        const query = `
            INSERT INTO vehicule (
                ministere, direction, service, niveau_vehicule, nom_pf, prenom_pf, 
                fonction_pf, tel_pf, email_pf, annee_vehicule, code_soa, matricule_user, 
                im_vehicule, marque_vehicule, type_vehicule, genre_vehicule, source_energie, 
                vin_vehicule, categorie, annee_circulation, etat_general, dispo_carte_grise, date_recensement
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
            RETURNING *
        `;
        
        const values = [
            ministere, direction, service, niveau_vehicule, nom_pf, prenom_pf, 
            fonction_pf, tel_pf, email_pf, annee_vehicule, code_soa, matricule_user, 
            im_vehicule, marque_vehicule, type_vehicule, genre_vehicule, source_energie, 
            vin_vehicule, categorie, new Date(annee_circulation), etat_general, dispo_carte_grise, date_recensement
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    } catch (error) {
        console.error("Erreur lors de la création du véhicule:", error);
        throw error;
    }
};

/**
 * Récupère un véhicule par son ID
 * @param {number} id - L'ID du véhicule
 * @returns {Promise<Object>} Le véhicule trouvé
 */
export const getVehiculeById = async (id) => {
    try {
        const result = await pool.query('SELECT * FROM vehicule WHERE id_vehicule = $1', [id]);
        return result.rows[0];
    } catch (error) {
        console.error(`Erreur lors de la récupération du véhicule avec l'ID ${id}:`, error);
        throw error;
    }
};

/**
 * Met à jour un véhicule existant
 * @param {number} id - L'ID du véhicule à mettre à jour
 * @param {Object} vehiculeData - Les nouvelles données du véhicule
 * @returns {Promise<Object>} Le véhicule mis à jour
 */
export const updateVehicule = async (id, vehiculeData) => {
    const {
        ministere,
        direction,
        service,
        niveau_vehicule,
        nom_pf,
        prenom_pf,
        fonction_pf,
        tel_pf,
        email_pf,
        annee_vehicule,
        code_soa,
        matricule_user,
        im_vehicule,
        marque_vehicule,
        type_vehicule,
        genre_vehicule,
        source_energie,
        vin_vehicule,
        categorie,
        annee_circulation,
        etat_general,
        dispo_carte_grise
    } = vehiculeData;

    try {
        const query = `
            UPDATE vehicule 
            SET 
                ministere = $1,
                direction = $2,
                service = $3,
                niveau_vehicule = $4,
                nom_pf = $5,
                prenom_pf = $6,
                fonction_pf = $7,
                tel_pf = $8,
                email_pf = $9,
                annee_vehicule = $10,
                code_soa = $11,
                matricule_user = $12,
                im_vehicule = $13,
                marque_vehicule = $14,
                type_vehicule = $15,
                genre_vehicule = $16,
                source_energie = $17,
                vin_vehicule = $18,
                categorie = $19,
                annee_circulation = $20,
                etat_general = $21,
                dispo_carte_grise = $22
            WHERE id_vehicule = $23
            RETURNING *
        `;
        
        const values = [
            ministere, direction, service, niveau_vehicule, nom_pf, prenom_pf, 
            fonction_pf, tel_pf, email_pf, annee_vehicule, code_soa, matricule_user, 
            im_vehicule, marque_vehicule, type_vehicule, genre_vehicule, source_energie, 
            vin_vehicule, categorie, new Date(annee_circulation), etat_general, dispo_carte_grise, id
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    } catch (error) {
        console.error(`Erreur lors de la mise à jour du véhicule avec l'ID ${id}:`, error);
        throw error;
    }
};

/**
 * Supprime un véhicule par son ID
 * @param {number} id - L'ID du véhicule à supprimer
 * @returns {Promise<Object>} Le véhicule supprimé
 */
export const deleteVehicule = async (id) => {
    try {
        const result = await pool.query('DELETE FROM vehicule WHERE id_vehicule = $1 RETURNING *', [id]);
        return result.rows[0];
    } catch (error) {
        console.error(`Erreur lors de la suppression du véhicule avec l'ID ${id}:`, error);
        throw error;
    }
};



































ROUTES/ VEHICLE.JSX

import express from 'express';
import {
    getAllVehicules,
    createVehicule,
    getVehiculeById,
    updateVehicule,
    deleteVehicule
} from '../models/vehicule.js';

const router = express.Router();

// Récupérer tous les véhicules
router.get('/', async (req, res) => {
    try {
        const vehicules = await getAllVehicules();
        res.json(vehicules);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Récupérer un véhicule par son ID
router.get('/:id', async (req, res) => {
    try {
        const vehicule = await getVehiculeById(req.params.id);
        if (!vehicule) {
            return res.status(404).json({ message: 'Véhicule non trouvé' });
        }
        res.json(vehicule);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Créer un nouveau véhicule
router.post('/', async (req, res) => {
    try {
        const newVehicule = await createVehicule(req.body);
        res.status(201).json(newVehicule);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Mettre à jour un véhicule
router.put('/:id', async (req, res) => {
    try {
        const updatedVehicule = await updateVehicule(req.params.id, req.body);
        if (!updatedVehicule) {
            return res.status(404).json({ message: 'Véhicule non trouvé' });
        }
        res.json(updatedVehicule);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Supprimer un véhicule
router.delete('/:id', async (req, res) => {
    try {
        const deletedVehicule = await deleteVehicule(req.params.id);
        if (!deletedVehicule) {
            return res.status(404).json({ message: 'Véhicule non trouvé' });
        }
        res.json({ message: 'Véhicule supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Rechercher des vehicules
router.get('/', async (req, res) => {
    try {
        const { vin, ministere } = req.query;
        let query = 'SELECT * FROM vehicules WHERE 1=1';
        const params = [];

        if (vin) {
            query += ' AND vin_vehicule ILIKE $' + (params.length + 1);
            params.push(`%${vin}%`);
        }

        if (ministere) {
            query += ' AND ministere ILIKE $' + (params.length + 1);
            params.push(`%${ministere}%`);
        }

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

export default router;