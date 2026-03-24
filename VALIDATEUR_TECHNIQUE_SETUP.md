# Guide d'Installation - Validateur Technique DigiCar

## 🎯 Objectif

Ajouter un deuxième utilisateur **Validateur Technique** à votre application DigiCar avec des rôles et permissions spécifiques.

---

## 📋 Étapes d'Installation

### 1. Base de Données PostgreSQL

Exécutez ces scripts SQL dans l'ordre :

#### Script 1 : Ajout du rôle
```bash
psql -v -h localhost -U votredbuser -d digicar_db -f backend/migrations/add_role_to_administrateur.sql
```

#### Script 2 : Tables de validation
```bash
psql -v -h localhost -U votredbuser -d digicar_db -f backend/migrations/create_validation_tables.sql
```

### 2. Utilisateur Validateur par Défaut

Un compte Validateur Technique est créé automatiquement :
- **Email** : `validator@digicar.mg`
- **Mot de passe** : `validator123`
- **Rôle** : `validateur_technique`

---

## 🔧 Modifications Apportées

### Backend
- ✅ `backend/routes/auth.js` : Gestion des rôles dans le login
- ✅ `backend/middleware/auth.js` : Inclusion du rôle dans le token
- ✅ `backend/middleware/roleAuth.js` : Middleware de vérification des rôles
- ✅ `backend/routes/validateur.js` : Routes spécifiques au validateur
- ✅ `backend/server.js` : Intégration des nouvelles routes

### Frontend
- ✅ `frontend/src/pages/Login.jsx` : Sélecteur de rôle visuel

### Base de Données
- ✅ Table `administrateur` : Ajout de la colonne `role`
- ✅ Table `historique_validation` : Suivi des actions de validation
- ✅ Table `pieces_jointes` : Gestion des documents
- ✅ Mise à jour des statuts de véhicules

---

## 🚀 Utilisation

### Connexion Administrateur
1. Choisir **"Administrateur"** dans le sélecteur
2. Entrer email et mot de passe
3. Accès complet à toutes les fonctionnalités

### Connexion Validateur Technique
1. Choisir **"Validateur Tech"** dans le sélecteur
2. Entrer email et mot de passe
3. Accès limité aux fonctions de validation

---

## 📊 Rôles et Permissions

### Administrateur
- ✅ Création/modification des fiches véhicule
- ✅ Gestion complète du recensement
- ✅ Demande de réparations
- ✅ Accès à tous les rapports

### Validateur Technique
- ✅ **Audit** : Vérification des fiches de recensement
- ✅ **Certification** : Validation d'entrée des véhicules
- ✅ **Contrôle** : Examen des pièces jointes (constatations, visas)
- ✅ **Arbitrage** : Validation/rejet des réparations
- ✅ **Clôture** : Mise à jour du statut des véhicules
- ❌ Modification des fiches véhicule
- ❌ Création de nouveaux véhicules

---

## 🔌 API Endpoints Validateur

### Véhicules en attente
```http
GET /api/validateur/vehicules-en-attente
```

### Valider une réparation
```http
POST /api/validateur/valider-reparation/:id
{
  "commentaire_validation": "Réparation conforme et validée"
}
```

### Rejeter une réparation
```http
POST /api/validateur/rejeter-reparation/:id
{
  "motif_rejet": "Montant du visa incorrect",
  "commentaire_validation": "Veuillez corriger le visa"
}
```

### Historique des validations
```http
GET /api/validateur/historique-validations
```

---

## 🔒 Sécurité

- **Token JWT** : Inclut le rôle de l'utilisateur
- **Middleware** : Vérification automatique des permissions
- **Contrôle d'accès** : Chaque route protégée selon le rôle

---

## 🐛 Dépannage

### Erreur "Rôle non autorisé"
- Vérifiez que l'utilisateur a le bon rôle dans la base de données
- Confirmez que le rôle sélectionné correspond à celui de l'utilisateur

### Erreur "Table doesn't exist"
- Exécutez les scripts SQL dans l'ordre requis
- Vérifiez les permissions de votre utilisateur PostgreSQL

### Problème de connexion
- Redémarrez le serveur backend après les modifications
- Vérifiez que les cookies sont bien activés dans le navigateur

---

## 📝 Notes Développeur

### Structure des rôles dans la base
```sql
SELECT id, nom_admin, email_admin, role FROM administrateur;
```

### Flux de validation
1. **Admin** : Crée une demande de réparation
2. **Validateur** : Reçoit la notification
3. **Validateur** : Examine les pièces jointes
4. **Validateur** : Valide ou rejette avec motif
5. **Système** : Met à jour le statut du véhicule

---

## 🎉 Résultat

Votre application DigiCar supporte maintenant deux types d'utilisateurs avec des interfaces et permissions adaptées à leurs rôles respectifs !
