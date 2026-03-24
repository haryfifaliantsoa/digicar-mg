import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const protect = async (req, res, next)=>{
    try{
        const token = req.cookies.token;

        if(!token){
            return res.status(401).json({message: "Non autorisé, aucun token"});
        }

        const decoded = jwt.verify(token,process.env.JWT_SECRET);

        // Essayer de récupérer le rôle, mais ne pas échouer si la colonne n'existe pas
        let administrateur;
        try {
            administrateur = await pool.query("SELECT id, nom_admin, email_admin, role FROM administrateur WHERE id=$1", [decoded.id]);
        } catch (err) {
            // Si la colonne role n'existe pas, utiliser la version sans rôle
            administrateur = await pool.query("SELECT id, nom_admin, email_admin FROM administrateur WHERE id=$1", [decoded.id]);
            if (administrateur.rows.length > 0) {
                administrateur.rows[0].role = 'administrateur'; // rôle par défaut
            }
        }

        if (administrateur.rows.length === 0){
            return res.status(401).json({message: 'Non autorisé, administrateur introuvable'});
        }

        req.administrateur = administrateur.rows[0];
        next();

    } catch(error){
        console.error(error);
        res.status(401).json({message:'Non autorisé, token échoué'});
    }
}

// Middleware spécifiques pour les rôles
export const requireRole = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.administrateur) {
            return res.status(401).json({ message: 'Non autorisé' });
        }

        if (!allowedRoles.includes(req.administrateur.role)) {
            return res.status(403).json({ 
                message: 'Accès refusé : rôle non autorisé',
                requiredRoles: allowedRoles,
                userRole: req.administrateur.role
            });
        }

        next();
    };
};

// Middleware spécifique pour les validateurs techniques
export const requireValidateurTechnique = requireRole(['validateur_technique']);

// Middleware spécifique pour les administrateurs
export const requireAdministrateur = requireRole(['administrateur']);

// Middleware pour les deux rôles
export const requireAdminOrValidateur = requireRole(['administrateur', 'validateur_technique']);