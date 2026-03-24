import express from 'express';
import {
    getAllVehicules,
    createVehicule,
    getVehiculeById,
    getVehiculeByVin,
    updateVehicule,
    deleteVehicule,
    createMultipleConstatations,
    getConstatationsByVin,
    getAllConstatationsWithVehicules,
    saveGeneratedPV,
    getAllGeneratedPVs,
    searchPVsByVIN,
    createDemandeReparation,
    getAllDemandesReparation
} from '../models/pg/vehicule.js';

import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { pool } from '../config/db.js';

// Configuration de multer pour l'upload de fichiers
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(process.cwd(), 'uploads/visa');
        // Créer le dossier s'il n'existe pas
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'visa-' + uniqueSuffix + '.' + file.originalname.split('.').pop());
    }
});
const upload = multer({ storage: storage });

const router = express.Router();

// Routes spécifiques - AVANT la route générique :id
router.get('/constatations/all', async (req, res) => {
    try {
        const constatations = await getAllConstatationsWithVehicules();
        res.json(constatations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/vin/:vin', async (req, res) => {
    try {
        const vehicule = await getVehiculeByVin(req.params.vin);
        if (!vehicule) {
            return res.status(404).json({ message: 'Véhicule non trouvé' });
        }
        res.json(vehicule);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/constatations/:vin', async (req, res) => {
    try {
        const constatations = await getConstatationsByVin(req.params.vin);
        res.json(constatations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/constatations', async (req, res) => {
    try {
        const { vin, constatations } = req.body;

        if (!vin || !constatations || !Array.isArray(constatations)) {
            return res.status(400).json({
                message: 'Données invalides: vin et constatations sont requis'
            });
        }

        const vehicule = await getVehiculeByVin(vin);
        if (!vehicule) {
            return res.status(404).json({ message: 'Véhicule non trouvé' });
        }

        const constatationsWithId = constatations.map(constatation => ({
            ...constatation,
            id_vehicule: vehicule.id_vehicule,
            vin_vehicule: vin
        }));

        const createdConstatations = await createMultipleConstatations(constatationsWithId);

        res.status(201).json({
            message: 'Constatations enregistrées avec succès',
            constatations: createdConstatations
        });
    } catch (error) {
        console.error('Erreur lors de l\'enregistrement des constatations:', error);
        res.status(500).json({ message: error.message });
    }
});

router.get('/pv-generes', async (req, res) => {
    try {
        const pvs = await getAllGeneratedPVs();
        res.json(pvs);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/save-pv', async (req, res) => {
    try {
        const pv = await saveGeneratedPV(req.body);
        res.json(pv);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/pv-search/:vin', async (req, res) => {
    try {
        const pvs = await searchPVsByVIN(req.params.vin);
        res.json(pvs);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Routes pour les demandes de réparation
router.post('/demande-reparation', upload.single('visa_file'), async (req, res) => {
    try {
        const {
            vin_vehicule,
            marque_vehicule,
            modele_vehicule,
            im_vehicule,
            etat_general,
            ministere,
            visa_acquis
        } = req.body;

        const visa_file_path = req.file ? req.file.path : null;
        const visa_file_name = req.file ? req.file.filename : null;

        const demandeData = {
            vin_vehicule,
            marque_vehicule,
            modele_vehicule,
            im_vehicule,
            etat_general,
            ministere,
            visa_acquis,
            visa_file_path,
            visa_file_name
        };

        const result = await createDemandeReparation(demandeData);

        res.status(201).json({ 
            message: 'Demande de réparation créée avec succès',
            id: result.id
        });
    } catch (error) {
        console.error('Erreur lors de la création de la demande:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

router.get('/demandes-reparation', async (req, res) => {
    try {
        const demandes = await getAllDemandesReparation();
        res.json(demandes);
    } catch (error) {
        console.error('Erreur lors de la récupération des demandes:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});


// Routes CRUD standards
router.get('/', async (req, res) => {
    try {
        const vehicules = await getAllVehicules();
        res.json(vehicules);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const newVehicule = await createVehicule(req.body);
        res.status(201).json(newVehicule);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Route générique :id - À LA FIN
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

// Route pour rechercher les véhicules pour quitus
router.get('/quitus/search', async (req, res) => {
    try {
        console.log('=== DÉBUT RECHERCHE QUITUS ===');
        const { ministere, annee } = req.query;
        console.log('Paramètres reçus:', { ministere, annee });
        
        if (!ministere || !annee) {
            console.log('ERREUR: Paramètres manquants');
            return res.status(400).json({ error: 'Paramètres ministere et annee requis' });
        }

        // Recherche par ministère ET année
        const query = `
            SELECT * FROM vehicule 
            WHERE ministere ILIKE $1 
            AND EXTRACT(YEAR FROM date_recensement) = $2
            ORDER BY marque_vehicule, modele_vehicule
        `;
        
        console.log('Requête SQL:', query);
        console.log('Valeurs des paramètres:', [`%${ministere}%`, annee]);
        
        const values = [`%${ministere}%`, annee];
        const result = await pool.query(query, values);
        
        console.log('Résultats trouvés:', result.rows.length);
        console.log('Premier résultat (si existe):', result.rows[0] || 'Aucun');
        
        res.json(result.rows);
        
    } catch (error) {
        console.error('=== ERREUR DÉTAILLÉE ===');
        console.error('Message:', error.message);
        console.error('Stack:', error.stack);
        console.error('Code:', error.code);
        console.error('=== FIN ERREUR ===');
        
        res.status(500).json({ 
            error: 'Erreur serveur', 
            details: error.message,
            code: error.code
        });
    }
});

// Sauvegarder un quitus généré
router.post('/quitus/save', async (req, res) => {
    try {
        const { ministere, annee, nombre_vehicules, fichier_pdf_name } = req.body;
        
        const query = `
            INSERT INTO quitus_generes (ministere, annee, nombre_vehicules, fichier_pdf_name)
            VALUES ($1, $2, $3, $4)
            RETURNING id
        `;
        
        const values = [ministere, annee, nombre_vehicules, fichier_pdf_name];
        const result = await pool.query(query, values);
        
        res.status(201).json({ 
            message: 'Quitus sauvegardé avec succès',
            id: result.rows[0].id
        });
    } catch (error) {
        console.error('Erreur lors de la sauvegarde du quitus:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer les quitus générés avec filtres
router.get('/quitus/liste', async (req, res) => {
    try {
        const { annee, ministere } = req.query;
        
        let query = 'SELECT * FROM quitus_generes WHERE 1=1';
        let values = [];
        let paramIndex = 1;
        
        if (annee && annee !== 'Tout') {
            query += ` AND annee = $${paramIndex}`;
            values.push(annee);
            paramIndex++;
        }
        
        if (ministere && ministere !== 'Tout') {
            query += ` AND ministere ILIKE $${paramIndex}`;
            values.push(`%${ministere}%`);
            paramIndex++;
        }
        
        query += ' ORDER BY date_generation DESC';
        
        const result = await pool.query(query, values);
        res.json(result.rows);
        
    } catch (error) {
        console.error('Erreur lors de la récupération des quitus:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Récupérer les ministères uniques
router.get('/quitus/ministeres', async (req, res) => {
    try {
        const query = 'SELECT DISTINCT ministere FROM quitus_generes ORDER BY ministere';
        const result = await pool.query(query);
        res.json(result.rows.map(row => row.ministere));
    } catch (error) {
        console.error('Erreur lors de la récupération des ministères:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Statistiques des recensements
router.get('/recensements/stats', async (req, res) => {
    try {
        const query = `
            SELECT 
                COUNT(*) as total,
                COUNT(CASE WHEN EXTRACT(MONTH FROM date_recensement) = EXTRACT(MONTH FROM CURRENT_DATE) 
                     AND EXTRACT(YEAR FROM date_recensement) = EXTRACT(YEAR FROM CURRENT_DATE) THEN 1 END) as ce_mois
            FROM vehicule
        `;
        
        const result = await pool.query(query);
        const stats = result.rows[0];
        
        // Récupérer les recensements récents
        const recensementsQuery = `
            SELECT * FROM vehicule 
            ORDER BY date_recensement DESC 
            LIMIT 20
        `;
        const recensementsResult = await pool.query(recensementsQuery);
        
        res.json({
            stats: {
                total: parseInt(stats.total),
                ceMois: parseInt(stats.ce_mois),
                parMinistere: {}
            },
            recensements: recensementsResult.rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des stats recensements:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Statistiques des constatations
router.get('/constatations/stats', async (req, res) => {
    try {
        // Récupérer les constatations avec infos véhicules en utilisant la fonction existante
        const constatations = await getAllConstatationsWithVehicules();
        
        // Calculer les statistiques
        const stats = {
            total: constatations.length,
            aReparer: 0,
            aRemplacer: 0,
            enCours: 0
        };
        
        // Analyser chaque constatation pour les statistiques
        constatations.forEach(constatation => {
            if (constatation.observations && Array.isArray(constatation.observations)) {
                constatation.observations.forEach(obs => {
                    // Utiliser la défaillance pour déterminer le type de réparation
                    const defaillance = (obs.defaillance || '').toLowerCase();
                    const pieces = (obs.pieces || '').toLowerCase();
                    
                    if (pieces.includes('réparer') || pieces.includes('reparer') || 
                        defaillance.includes('usure') || defaillance.includes('réglage') || 
                        defaillance.includes('reglage')) {
                        stats.aReparer++;
                    }
                    if (pieces.includes('remplacer') || pieces.includes('remplacement') || 
                        defaillance.includes('embrayage') || defaillance.includes('disque') || 
                        defaillance.includes('plaquette')) {
                        stats.aRemplacer++;
                    }
                });
            }
            
            // Compter celles en cours (moins de 30 jours)
            const dateConstat = new Date(constatation.date_constatation);
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            if (dateConstat > thirtyDaysAgo) {
                stats.enCours++;
            }
        });
        
        // Aplatir les données pour le tableau frontend
        const flattenedConstatations = [];
        constatations.forEach(constatation => {
            if (constatation.observations && Array.isArray(constatation.observations)) {
                constatation.observations.forEach((obs, index) => {
                    // Utiliser la défaillance pour déterminer le statut
                    const defaillance = (obs.defaillance || '').toLowerCase();
                    const pieces = (obs.pieces || '').toLowerCase();
                    
                    let statut = 'a_reparer'; // par défaut
                    if (pieces.includes('remplacer') || pieces.includes('remplacement') || 
                        defaillance.includes('embrayage') || defaillance.includes('disque') || 
                        defaillance.includes('plaquette')) {
                        statut = 'a_remplacer';
                    }
                    
                    flattenedConstatations.push({
                        id: `${constatation.id_vehicule}_${index}`, // ID composite pour la clé React
                        date_constatation: constatation.date_constatation,
                        marque_vehicule: constatation.marque_vehicule,
                        modele_vehicule: constatation.modele_vehicule,
                        im_vehicule: constatation.im_vehicule,
                        systeme: obs.systeme,
                        defaillance: obs.defaillance,
                        priorite: obs.priorite,
                        statut: statut
                    });
                });
            }
        });
        
        res.json({
            stats: stats,
            constatations: flattenedConstatations
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des stats constatations:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Statistiques des réparations
router.get('/reparations/stats', async (req, res) => {
    try {
        // Vérifier d'abord si la colonne statut_reparation existe
        const checkColumnQuery = `
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'demandes_reparation' 
            AND column_name = 'statut_reparation'
        `;
        const columnCheck = await pool.query(checkColumnQuery);
        const hasStatusColumn = columnCheck.rows.length > 0;
        
        let query, stats;
        
        if (hasStatusColumn) {
            // Si la colonne existe, utiliser la requête complète
            query = `
                SELECT 
                    COUNT(*) as total,
                    COUNT(CASE WHEN statut_reparation = 'en_attente' THEN 1 END) as en_attente,
                    COUNT(CASE WHEN statut_reparation = 'en_cours' THEN 1 END) as en_cours,
                    COUNT(CASE WHEN statut_reparation = 'terminee' THEN 1 END) as reparees
                FROM demandes_reparation
            `;
            const result = await pool.query(query);
            stats = result.rows[0];
        } else {
            // Si la colonne n'existe pas, utiliser des valeurs par défaut
            query = `SELECT COUNT(*) as total FROM demandes_reparation`;
            const result = await pool.query(query);
            const total = result.rows[0].total;
            stats = {
                total: parseInt(total),
                en_attente: parseInt(total), // Tout est considéré comme en attente par défaut
                en_cours: 0,
                reparees: 0
            };
        }
        
        // Récupérer les réparations (adapter la requête selon la présence de la colonne)
        let reparationsQuery;
        if (hasStatusColumn) {
            reparationsQuery = `
                SELECT *, 
                       COALESCE(statut_reparation, 'en_attente') as statut_reparation
                FROM demandes_reparation 
                ORDER BY date_demande DESC
                LIMIT 50
            `;
        } else {
            reparationsQuery = `
                SELECT *, 'en_attente' as statut_reparation
                FROM demandes_reparation 
                ORDER BY date_demande DESC
                LIMIT 50
            `;
        }
        
        const reparationsResult = await pool.query(reparationsQuery);
        
        res.json({
            stats: {
                total: parseInt(stats.total),
                enAttente: parseInt(stats.en_attente || stats.en_attente),
                enCours: parseInt(stats.en_cours || 0),
                reparees: parseInt(stats.reparees || 0)
            },
            reparations: reparationsResult.rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des stats réparations:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});


// Valider une réparation
router.put('/reparations/:id/valider', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Vérifier si la colonne existe
        const checkColumnQuery = `
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'demandes_reparation' 
            AND column_name = 'statut_reparation'
        `;
        const columnCheck = await pool.query(checkColumnQuery);
        const hasStatusColumn = columnCheck.rows.length > 0;
        
        if (!hasStatusColumn) {
            return res.status(400).json({ error: 'La colonne statut_reparation n\'existe pas dans la table' });
        }
        
        const query = `
            UPDATE demandes_reparation 
            SET statut_reparation = 'terminee', 
                date_validation = CURRENT_DATE
            WHERE id = $1
            RETURNING *
        `;
        
        const result = await pool.query(query, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Réparation non trouvée' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Erreur lors de la validation de la réparation:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Statistiques des recensements
router.get('/recensements/stats', async (req, res) => {
    try {
        // Statistiques générales
        const statsQuery = `
            SELECT 
                COUNT(*) as total,
                COUNT(CASE WHEN date_recensement >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as ce_mois,
                COUNT(CASE WHEN status_recense != 'OK' OR status_recense IS NULL THEN 1 END) as en_attente
            FROM vehicule
        `;
        
        const statsResult = await pool.query(statsQuery);
        const stats = statsResult.rows[0];
        
        // Nombre de ministères uniques
        const ministresQuery = `
            SELECT COUNT(DISTINCT ministere) as nombre_ministeres
            FROM vehicule
            WHERE ministere IS NOT NULL AND ministere != ''
        `;
        const ministresResult = await pool.query(ministresQuery);
        
        // Récupérer les recensements récents avec toutes les informations
        const recensementsQuery = `
            SELECT 
                id_vehicule,
                date_recensement,
                ministere,
                marque_vehicule,
                modele_vehicule,
                im_vehicule,
                vin_vehicule,
                status_recense,
                nom_pf,
                prenom_pf
            FROM vehicule 
            ORDER BY date_recensement DESC NULLS LAST, id_vehicule DESC
            LIMIT 50
        `;
        const recensementsResult = await pool.query(recensementsQuery);
        
        res.json({
            stats: {
                total: parseInt(stats.total),
                ceMois: parseInt(stats.ce_mois),
                nombreMinisteres: parseInt(ministresResult.rows[0].nombre_ministeres),
                enAttente: parseInt(stats.en_attente)
            },
            recensements: recensementsResult.rows
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des stats recensements:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Route pour servir les fichiers visa de bon de commande
router.get('/visa/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Récupérer les informations de la demande de réparation
        const query = 'SELECT visa_file_path, visa_file_name FROM demandes_reparation WHERE id = $1';
        const result = await pool.query(query, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Visa non trouvé' });
        }
        
        const { visa_file_path, visa_file_name } = result.rows[0];
        
        if (!visa_file_path) {
            return res.status(404).json({ error: 'Aucun fichier visa associé à cette demande' });
        }
        
        // Servir le fichier
        const path = require('path');
        const fs = require('fs');
        
        if (!fs.existsSync(visa_file_path)) {
            return res.status(404).json({ error: 'Fichier visa non trouvé sur le serveur' });
        }
        
        res.sendFile(visa_file_path, {
            filename: visa_file_name || 'visa.pdf',
            dotfiles: 'deny'
        });
        
    } catch (error) {
        console.error('Erreur lors de la récupération du visa:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

export default router;