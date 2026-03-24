import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const cookieOption = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Strict',
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 jours
}

const generateToken = (id, role) =>{
    return jwt.sign({id, role}, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
}

// Inscription

router.post('/register',async (req, res) => {
    const {nom_admin,email_admin,password_admin } = req.body;

    if (!nom_admin || !email_admin || !password_admin) {
        return res.status(400).json({message: 'Veuillez remplir les champs vides'});
    }

    const adminExists = await pool.query('SELECT * FROM administrateur WHERE email_admin = $1', [email_admin]);

    if (adminExists.rows.length > 0){
        return res.status(400).json({message: 'Administrateur dèjà existant'});
    }

    const hashedPassword = await bcrypt.hash(password_admin, 10);

    const newAdmin = await pool.query(
        'INSERT INTO administrateur(nom_admin, email_admin, password_admin, role) VALUES ($1, $2, $3, $4) RETURNING id, nom_admin, email_admin, role',
        [nom_admin, email_admin,hashedPassword, 'administrateur']
    );

    const token =generateToken(newAdmin.rows[0].id, newAdmin.rows[0].role);

    res.cookie('token', token, cookieOption);

    return res.status(201).json({ administrateur : newAdmin.rows[0] });
})

// Login

router.post('/login', async(req, res)=>{
    const{email_admin,password_admin, selectedRole}=req.body;
    console.log('Tentative de login:', { email_admin, selectedRole });
    
    if(!email_admin || !password_admin){
        return res.status(400).json({message: 'Veuilez remplir les champs vides'});
    }

    const administrateur = await pool.query('SELECT * FROM administrateur WHERE email_admin = $1',[email_admin]);
    console.log('Utilisateur trouvé:', administrateur.rows.length > 0);

    if (administrateur.rows.length === 0){
        return res.status(400).json({message: 'Mot de passe incorrect'});
    }

    const adminData = administrateur.rows[0];
    console.log('Rôle utilisateur:', adminData.role, 'Rôle sélectionné:', selectedRole);

    // Vérifier si le rôle sélectionné correspond au rôle de l'utilisateur
    if (selectedRole && adminData.role !== selectedRole) {
        console.log('Conflit de rôle détecté');
        return res.status(403).json({message: 'Rôle non autorisé pour cet utilisateur'});
    }

    const isMatch = await bcrypt.compare(password_admin, adminData.password_admin);
    console.log('Mot de passe valide:', isMatch);

    if (!isMatch){
        return res.status(400).json({message:'Mot de passe incorrect'});
    }

    const token = generateToken(adminData.id, adminData.role);

    res.cookie('token', token,cookieOption);

    res.json({administrateur: {
        id: adminData.id, 
        nom_admin: adminData.nom_admin, 
        email_admin: adminData.email_admin,
        role: adminData.role}});

})

// Moi

router.get('/me', protect, async (req, res)=>{
    res.json(req.administrateur)

})

// Logout

router.post('/logout', (req,res)=>{
    res.cookie('token', '',{...cookieOption, maxAge:1});
    res.json({message:'Vous êtes connecté avec succès'});
})

export default router;