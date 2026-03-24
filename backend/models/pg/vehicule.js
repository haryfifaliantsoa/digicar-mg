import { pool } from "../../config/db.js";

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
        ministere, direction, service, niveau_vehicule, nom_pf, prenom_pf, fonction_pf,
        tel_pf, email_pf, annee_vehicule, code_soa, matricule_user, im_vehicule,
        dispo_carte_grise, annee_circulation, marque_vehicule, type_vehicule, genre_vehicule,
        source_energie, vin_vehicule, categorie, etat_general, carte_rose_debut,
        carte_rose_fin, prise_en_charge, modele_vehicule, source_energie_autre,
        carrosserie_vehicule, nb_place, date_recensement, num_serie, num_moteur
    } = vehiculeData;

    try {
        const result = await pool.query(
            `INSERT INTO vehicule (
                ministere, direction, service, niveau_vehicule, nom_pf, prenom_pf, fonction_pf,
                tel_pf, email_pf, annee_vehicule, code_soa, matricule_user, im_vehicule,
                dispo_carte_grise, annee_circulation, marque_vehicule, type_vehicule, genre_vehicule,
                source_energie, vin_vehicule, categorie, etat_general, carte_rose_debut,
                carte_rose_fin, prise_en_charge, modele_vehicule, source_energie_autre,
                carrosserie_vehicule, nb_place, date_recensement, num_serie, num_moteur
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33)
            RETURNING *`,
            [
                ministere, direction, service, niveau_vehicule, nom_pf, prenom_pf, fonction_pf,
                tel_pf, email_pf, annee_vehicule, code_soa, matricule_user, im_vehicule,
                dispo_carte_grise, annee_circulation, marque_vehicule, type_vehicule, genre_vehicule,
                source_energie, vin_vehicule, categorie, etat_general, carte_rose_debut,
                carte_rose_fin, prise_en_charge, modele_vehicule, source_energie_autre,
                carrosserie_vehicule, nb_place, date_recensement, num_serie, num_moteur
            ]
        );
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
 * @param {string} vin - Le VIN du véhicule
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
        dispo_carte_grise,
        date_recensement,
        num_serie,
        num_moteur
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
                dispo_carte_grise = $22,
                num_serie = $23,
                num_moteur = $24
            WHERE id_vehicule = $25
            RETURNING *
        `;
        
        const values = [
            ministere, direction, service, niveau_vehicule, nom_pf, prenom_pf, 
            fonction_pf, tel_pf, email_pf, annee_vehicule, code_soa, matricule_user, 
            im_vehicule, marque_vehicule, type_vehicule, genre_vehicule, source_energie, 
            vin_vehicule, categorie, new Date(annee_circulation), etat_general, dispo_carte_grise,
            num_serie, num_moteur, id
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

/**
 * Récupère un véhicule par son VIN
 * @param {string} vin - Le VIN du véhicule
 * @returns {Promise<Object>} Le véhicule trouvé ou null
 */
export const getVehiculeByVin = async (vin) => {
    try {
        const result = await pool.query('SELECT * FROM vehicule WHERE vin_vehicule = $1', [vin]);
        return result.rows[0] || null;
    } catch (error) {
        console.error("Erreur lors de la recherche du véhicule par VIN:", error);
        throw error;
    }
};

/**
 * Crée une nouvelle constatation liée à un véhicule
 * @param {Object} constatationData - Les données de la constatation
 * @returns {Promise<Object>} La constatation créée
 */
export const createConstatation = async (constatationData) => {
    const {
        id_vehicule,
        vin_vehicule,
        systeme,
        defaillance,
        pieces,
        unite,
        quantite,
        observation,
        priorite
    } = constatationData;

    try {
        const query = `
            INSERT INTO constatations 
            (id_vehicule, vin_vehicule, systeme, defaillance, pieces, unite, quantite, observation, priorite)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
        `;
        
        const values = [
            id_vehicule,
            vin_vehicule,
            systeme,
            defaillance,
            pieces,
            unite || 'Nbre',
            quantite || 1,
            observation,
            priorite || '01'
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    } catch (error) {
        console.error("Erreur lors de la création de la constatation:", error);
        throw error;
    }
};

/**
 * Crée plusieurs constatations en une seule transaction
 * @param {Array} constatations - Liste des constatations à créer
 * @returns {Promise<Array>} Liste des constatations créées
 */
export const createMultipleConstatations = async (constatations) => {
    const client = await pool.connect();
    
    try {
        await client.query('BEGIN');
        
        const createdConstatations = [];
        
        for (const constatation of constatations) {
            const query = `
                INSERT INTO constatations 
                (id_vehicule, vin_vehicule, systeme, defaillance, pieces, unite, quantite, observation, priorite)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                RETURNING *
            `;
            
            const values = [
                constatation.id_vehicule,
                constatation.vin_vehicule,
                constatation.systeme,
                constatation.defaillance,
                constatation.pieces,
                constatation.unite || 'Nbre',
                constatation.quantite || 1,
                constatation.observation,
                constatation.priorite || '01'
            ];

            const result = await client.query(query, values);
            createdConstatations.push(result.rows[0]);
        }
        
        await client.query('COMMIT');
        return createdConstatations;
    } catch (error) {
        await client.query('ROLLBACK');
        console.error("Erreur lors de la création multiple des constatations:", error);
        throw error;
    } finally {
        client.release();
    }
};

/**
 * Récupère toutes les constatations d'un véhicule
 * @param {string} vin - Le VIN du véhicule
 * @returns {Promise<Array>} Liste des constatations
 */
export const getConstatationsByVin = async (vin) => {
    try {
        const result = await pool.query(
            'SELECT * FROM constatations WHERE vin_vehicule = $1 ORDER BY date_constatation DESC',
            [vin]
        );
        return result.rows;
    } catch (error) {
        console.error("Erreur lors de la récupération des constatations:", error);
        throw error;
    }
};

/**
 * Récupère toutes les constatations avec infos des véhicules
 * @returns {Promise<Array>} Liste des constatations avec infos véhicules
 */
export const getAllConstatationsWithVehicules = async () => {
    try {
        const query = `
            SELECT 
                c.*,
                v.marque_vehicule,
                v.modele_vehicule,
                v.im_vehicule,
                v.vin_vehicule
            FROM constatations c
            LEFT JOIN vehicule v ON c.id_vehicule = v.id_vehicule
            ORDER BY c.date_constatation DESC
            LIMIT 50
        `;
        
        const result = await pool.query(query);
        
        // Grouper par véhicule pour éviter les doublons
        const groupedConstatations = {};
        result.rows.forEach(row => {
            const key = row.vin_vehicule;
            if (!groupedConstatations[key]) {
                groupedConstatations[key] = {
                    vin_vehicule: row.vin_vehicule,
                    marque_vehicule: row.marque_vehicule,
                    modele_vehicule: row.modele_vehicule,
                    im_vehicule: row.im_vehicule,
                    date_constatation: row.date_constatation,
                    observations: [],
                    id_vehicule: row.id_vehicule
                };
            }
            groupedConstatations[key].observations.push({
                systeme: row.systeme,
                defaillance: row.defaillance,
                pieces: row.pieces,
                observation: row.observation,
                priorite: row.priorite
            });
        });
        
        return Object.values(groupedConstatations);
    } catch (error) {
        console.error("Erreur lors de la récupération des constatations:", error);
        throw error;
    }
};

/**
 * Enregistre un PV généré dans la base de données
 * @param {Object} pvData - Données du PV
 * @returns {Promise<Object>} PV enregistré
 */
export const saveGeneratedPV = async (pvData) => {
    try {
        const query = `
            INSERT INTO pv_generes 
            (type_pv, vin_vehicule, id_vehicule, nom_fichier, date_generation, chemin_fichier, donnees_pdf)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `;
        const values = [
            pvData.type_pv, // 'constatation' ou 'reception'
            pvData.vin_vehicule,
            pvData.id_vehicule,
            pvData.nom_fichier,
            new Date(),
            pvData.chemin_fichier || null,
            JSON.stringify(pvData.donnees_pdf)
        ];
        
        const result = await pool.query(query, values);
        return result.rows[0];
    } catch (error) {
        console.error("Erreur lors de l'enregistrement du PV:", error);
        throw error;
    }
};

/**
 * Récupère tous les PV générés
 * @returns {Promise<Array>} Liste des PV générés
 */
export const getAllGeneratedPVs = async () => {
    try {
        const result = await pool.query(`
            SELECT pg.*, v.marque_vehicule, v.modele_vehicule, v.im_vehicule
            FROM pv_generes pg
            LEFT JOIN vehicule v ON pg.vin_vehicule = v.vin_vehicule
            ORDER BY pg.date_generation DESC
        `);
        return result.rows;
    } catch (error) {
        console.error("Erreur lors de la récupération des PV générés:", error);
        throw error;
    }
};

/**
 * Recherche des PV par VIN
 * @param {string} vin - VIN à rechercher
 * @returns {Promise<Array>} PV trouvés
 */
export const searchPVsByVIN = async (vin) => {
    try {
        const result = await pool.query(`
            SELECT pg.*, v.marque_vehicule, v.modele_vehicule, v.im_vehicule
            FROM pv_generes pg
            LEFT JOIN vehicule v ON pg.vin_vehicule = v.vin_vehicule
            WHERE pg.vin_vehicule ILIKE $1
            ORDER BY pg.date_generation DESC
        `, [`%${vin}%`]);
        return result.rows;
    } catch (error) {
        console.error("Erreur lors de la recherche des PV:", error);
        throw error;
    }
};



// Fonctions pour les demandes de réparation
export const createDemandeReparation = async (demandeData) => {
    const {
        vin_vehicule,
        marque_vehicule,
        modele_vehicule,
        im_vehicule,
        etat_general,
        ministere,
        visa_acquis,
        visa_file_path,
        visa_file_name
    } = demandeData;

    const query = `
        INSERT INTO demandes_reparation 
        (vin_vehicule, marque_vehicule, modele_vehicule, im_vehicule, etat_general, ministere, visa_acquis, visa_file_path, visa_file_name)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id
    `;

    const values = [
        vin_vehicule,
        marque_vehicule,
        modele_vehicule,
        im_vehicule,
        etat_general,
        ministere,
        visa_acquis,
        visa_file_path,
        visa_file_name
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};

export const getAllDemandesReparation = async () => {
    const query = 'SELECT * FROM demandes_reparation ORDER BY date_demande DESC';
    const result = await pool.query(query);
    return result.rows;
};