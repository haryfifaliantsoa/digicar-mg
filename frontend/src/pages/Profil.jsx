import React, { useState, useEffect } from 'react';
import { UserCircle, Mail, Shield, Calendar, Edit2, LogOut, X } from 'lucide-react';
import axios from 'axios';

const Profil = ({ administrateur, setAdmin }) => {
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        role: ''
    });

    useEffect(() => {
        if (administrateur) {
            setFormData({
                nom: administrateur.nom || '',
                email: administrateur.email || '',
                role: administrateur.role || ''
            });
        }
    }, [administrateur]);

    const handleLogout = async () => {
        try {
            await axios.post("/api/auth/logout");
            setAdmin(null);
            window.location.href = "/";
        } catch (error) {
            console.error("Erreur lors de la déconnexion", error);
            alert("Une erreur est survenue lors de la déconnexion.");
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSaveProfile = async () => {
        try {
            await axios.put('/api/auth/profile', formData);
            setEditMode(false);
            alert("Profil mis à jour avec succès !");
        } catch (error) {
            console.error("Erreur lors de la mise à jour du profil", error);
            alert("Une erreur est survenue lors de la mise à jour du profil.");
        }
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case 'administrateur':
                return 'Administrateur';
            case 'validateur_technique':
                return 'Validateur Technique';
            default:
                return role;
        }
    };

    const getRoleColor = (role) => {
        switch (role) {
            case 'administrateur':
                return 'bg-purple-100 text-purple-800';
            case 'validateur_technique':
                return 'bg-blue-100 text-blue-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    if (!administrateur) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <UserCircle size={64} className="mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">Veuillez vous connecter pour accéder à votre profil.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                {/* En-tête */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-900">Mon Profil</h1>
                        <button
                            onClick={() => setEditMode(!editMode)}
                            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            <Edit2 size={18} />
                            <span>{editMode ? 'Annuler' : 'Modifier'}</span>
                        </button>
                    </div>
                </div>

                {/* Informations principales */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <div className="flex items-center space-x-6 mb-6">
                        <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <span className="text-white text-3xl font-bold">
                                {administrateur.nom ? administrateur.nom.charAt(0).toUpperCase() : 'U'}
                            </span>
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                {administrateur.nom || 'Nom non défini'}
                            </h2>
                            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${getRoleColor(administrateur.role)}`}>
                                {getRoleLabel(administrateur.role)}
                            </span>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                    <UserCircle size={18} className="mr-2" />
                                    Nom complet
                                </label>
                                {editMode ? (
                                    <input
                                        type="text"
                                        name="nom"
                                        value={formData.nom}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                ) : (
                                    <p className="text-gray-900">{administrateur.nom || 'Non renseigné'}</p>
                                )}
                            </div>

                            <div>
                                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                    <Mail size={18} className="mr-2" />
                                    Email
                                </label>
                                {editMode ? (
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                ) : (
                                    <p className="text-gray-900">{administrateur.email || 'Non renseigné'}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                    <Shield size={18} className="mr-2" />
                                    Rôle
                                </label>
                                <p className="text-gray-900">{getRoleLabel(administrateur.role)}</p>
                            </div>

                            <div>
                                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                                    <Calendar size={18} className="mr-2" />
                                    Date de création
                                </label>
                                <p className="text-gray-900">
                                    {administrateur.createdAt ? 
                                        new Date(administrateur.createdAt).toLocaleDateString('fr-FR', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric'
                                        }) : 
                                        'Non disponible'
                                    }
                                </p>
                            </div>
                        </div>
                    </div>

                    {editMode && (
                        <div className="mt-6 flex justify-end space-x-3">
                            <button
                                onClick={() => setEditMode(false)}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleSaveProfile}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Enregistrer les modifications
                            </button>
                        </div>
                    )}
                </div>

                {/* Actions rapides */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions rapides</h3>
                    <div className="space-y-3">
                        <button
                            onClick={() => setShowLogoutModal(true)}
                            className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition-colors group"
                        >
                            <div className="flex items-center space-x-3">
                                <LogOut size={20} className="text-red-600" />
                                <span className="font-medium text-gray-900 group-hover:text-red-600">
                                    Se déconnecter
                                </span>
                            </div>
                            <span className="text-sm text-gray-500">Quitter votre session</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal de confirmation de déconnexion */}
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Confirmation de déconnexion</h3>
                            <button
                                onClick={() => setShowLogoutModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <p className="text-gray-600 mb-6">
                            Êtes-vous sûr de vouloir vous déconnecter ? Vous devrez vous reconnecter pour accéder à votre compte.
                        </p>
                        <div className="flex space-x-3">
                            <button
                                onClick={() => setShowLogoutModal(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleLogout}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                            >
                                Se déconnecter
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profil;
