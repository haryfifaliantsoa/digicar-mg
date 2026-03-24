// Middleware pour vérifier les rôles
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
