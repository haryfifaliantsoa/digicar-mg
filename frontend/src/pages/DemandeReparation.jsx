import React, { useState, useEffect } from 'react';
import { Search, ArrowLeft, Upload, Send, FileText, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const DemandeReparation = () => {
    const navigate = useNavigate();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
    const [vin, setVin] = useState('');
    const [vehiculeInfo, setVehiculeInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [constatationExists, setConstatationExists] = useState(false);
    const [visaAcquis, setVisaAcquis] = useState('');
    const [visaFile, setVisaFile] = useState(null);
    const [showUploadButton, setShowUploadButton] = useState(false);
    const [showSendButton, setShowSendButton] = useState(false);
    const [allVehicules, setAllVehicules] = useState([]);

    // Charger tous les véhicules au montage
    useEffect(() => {
        fetchAllVehicules();
    }, []);

    const fetchAllVehicules = async () => {
        try {
            const response = await axios.get('/api/vehicules');
            setAllVehicules(response.data);
        } catch (error) {
            console.error('Erreur lors du chargement des véhicules:', error);
        }
    };

    // Rechercher le véhicule par VIN
    const searchVehicule = async () => {
        if (!vin.trim()) return;

        setLoading(true);
        try {
            // Récupérer les informations du véhicule
            const vehiculeResponse = await axios.get(`/api/vehicules/vin/${vin}`);
            setVehiculeInfo(vehiculeResponse.data);

            // Vérifier si une constatation existe pour ce VIN
            const constatationResponse = await axios.get(`/api/vehicules/constatations/${vin}`);
            setConstatationExists(constatationResponse.data.length > 0);

        } catch (error) {
            console.error('Erreur lors de la recherche:', error);
            setVehiculeInfo(null);
            setConstatationExists(false);
            alert('Véhicule non trouvé');
        } finally {
            setLoading(false);
        }
    };

    // Rechercher un véhicule spécifique par VIN (depuis la liste)
    const searchVehiculeByVIN = async (vinToSearch) => {
        setLoading(true);
        try {
            // Récupérer les informations du véhicule
            const vehiculeResponse = await axios.get(`/api/vehicules/vin/${vinToSearch}`);
            setVehiculeInfo(vehiculeResponse.data);

            // Vérifier si une constatation existe pour ce VIN
            const constatationResponse = await axios.get(`/api/vehicules/constatations/${vinToSearch}`);
            setConstatationExists(constatationResponse.data.length > 0);

        } catch (error) {
            console.error('Erreur lors de la recherche:', error);
            setVehiculeInfo(null);
            setConstatationExists(false);
        } finally {
            setLoading(false);
        }
    };

    // Gérer le changement de radio button
    const handleVisaChange = (value) => {
        setVisaAcquis(value);
        setShowUploadButton(value === 'Acquis');
        setShowSendButton(false);
        setVisaFile(null);
    };

    // Gérer l'importation du fichier
    const handleFileImport = (event) => {
        const file = event.target.files[0];
        if (file) {
            setVisaFile(file);
            setShowSendButton(true);
        }
    };

    // Envoyer la demande de réparation
    const submitDemande = async () => {
        if (!vehiculeInfo || !visaAcquis) {
            alert('Veuillez remplir toutes les informations requises');
            return;
        }

        if (visaAcquis === 'Acquis' && !visaFile) {
            alert('Veuillez importer le Visa de bon de Commande');
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('vin_vehicule', vin);
            formData.append('visa_acquis', visaAcquis);
            formData.append('marque_vehicule', vehiculeInfo.marque_vehicule);
            formData.append('modele_vehicule', vehiculeInfo.modele_vehicule);
            formData.append('im_vehicule', vehiculeInfo.im_vehicule);
            formData.append('etat_general', vehiculeInfo.etat_general);
            formData.append('ministere', vehiculeInfo.ministere);

            if (visaFile) {
                formData.append('visa_file', visaFile);
            }

            await axios.post('/api/vehicules/demande-reparation', formData);
            alert('Demande de réparation envoyée avec succès!');
            navigate('/documents');

        } catch (error) {
            console.error('Erreur lors de l\'envoi de la demande:', error);
            alert('Erreur lors de l\'envoi de la demande');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {/* Header */}
            <div className="sticky top-0 z-30 bg-white shadow-sm p-4 flex items-center justify-between px-8">
                <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 w-1/3 border border-gray-200">
                    <input
                        type="text"
                        placeholder="Rechercher"
                        className="bg-transparent outline-none w-full text-sm"
                    />
                    <Search size={18} className="text-gray-400" />
                </div>
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <Bell className="text-blue-700" size={24} />
                        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center">4</span>
                    </div>
                    <img src="../../image/2160px-MEF_Madagascar_2024.png" alt="Logo" className="h-10 w-10 object-contain" />
                </div>
            </div>
            
            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <div className="sticky top-0 z-30 bg-white shadow-sm p-4 flex items-center justify-between px-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/documents')}
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                        >
                            <ArrowLeft size={20} />
                            Retour
                        </button>
                        <h1 className="text-xl font-bold text-gray-800">Demander une réparation de véhicule</h1>
                    </div>
                </div>

                <div className="flex gap-6 px-8 py-8">
                    {/* Colonne de gauche - Liste des véhicules */}
                    <div className="w-1/3">
                        <div className="bg-white rounded-lg shadow-md p-4">
                            <h3 className="text-lg font-semibold mb-4">Véhicules enregistrés</h3>
                            <div className="space-y-2 max-h-[600px] overflow-y-auto">
                                {allVehicules.map((vehicule) => (
                                    <div
                                        key={vehicule.id}
                                        className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                                        onClick={() => {
                                            setVin(vehicule.vin_vehicule);
                                            searchVehiculeByVIN(vehicule.vin_vehicule);
                                        }}
                                    >
                                        <div className="text-sm font-medium text-gray-900">
                                            {vehicule.im_vehicule}
                                        </div>
                                        <div className="text-xs text-gray-600">
                                            {vehicule.marque_vehicule} {vehicule.modele_vehicule}
                                        </div>
                                        <div className="text-xs text-gray-500 font-mono">
                                            VIN: {vehicule.vin_vehicule}
                                        </div>
                                    </div>
                                ))}
                                {allVehicules.length === 0 && (
                                    <div className="text-center text-gray-500 py-8">
                                        Aucun véhicule enregistré
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Colonne de droite - Formulaire */}
                    <div className="flex-1">
                        <div className="max-w-4xl">
                            {/* Section de recherche VIN */}
                            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                                <h2 className="text-lg font-semibold mb-4">Rechercher un véhicule</h2>
                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <input
                                            type="text"
                                            placeholder="Insérer le N°VIN du véhicule"
                                            value={vin}
                                            onChange={(e) => setVin(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            onKeyPress={(e) => e.key === 'Enter' && searchVehicule()}
                                        />
                                    </div>
                                    <button
                                        onClick={searchVehicule}
                                        disabled={loading}
                                        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                                    >
                                        <Search size={20} />
                                        {loading ? 'Recherche...' : 'Rechercher'}
                                    </button>
                                </div>
                            </div>

                            {/* Informations du véhicule */}
                            {vehiculeInfo && (
                                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                                    <h3 className="text-lg font-semibold mb-4">Informations du véhicule</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><strong>VIN:</strong> {vehiculeInfo.vin_vehicule}</div>
                                        <div><strong>Immatriculation:</strong> {vehiculeInfo.im_vehicule}</div>
                                        <div><strong>État:</strong> {vehiculeInfo.etat_general}</div>
                                        <div><strong>Marque:</strong> {vehiculeInfo.marque_vehicule}</div>
                                        <div><strong>Modèle:</strong> {vehiculeInfo.modele_vehicule}</div>
                                        <div><strong>Ministère:</strong> {vehiculeInfo.ministere}</div>
                                    </div>
                                </div>
                            )}

                            {/* Message si pas de constatation */}
                            {vehiculeInfo && !constatationExists && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                                    <p className="text-yellow-800">
                                        Il paraît que vous n'avez pas encore effectué une constatation technique pour cette véhicule,
                                        veuillez le diagnostiquer{' '}
                                        <button
                                            onClick={() => navigate('/constatation-visuelle')}
                                            className="text-blue-600 underline hover:text-blue-800"
                                        >
                                            ici
                                        </button>
                                    </p>
                                </div>
                            )}

                            {/* Section Visa du Bon de Commande */}
                            {vehiculeInfo && constatationExists && (
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <h3 className="text-lg font-semibold mb-4">Visa du Bon de Commande</h3>
                                    <p className="text-sm text-gray-600 mb-4">
                                        (Cette phase d'autorisation financière est obligatoire)
                                    </p>

                                    <div className="space-y-3 mb-6">
                                        <label className="flex items-center gap-3">
                                            <input
                                                type="radio"
                                                name="visa"
                                                value="Acquis"
                                                checked={visaAcquis === 'Acquis'}
                                                onChange={(e) => handleVisaChange(e.target.value)}
                                                className="w-4 h-4 text-blue-600"
                                            />
                                            <span>Acquis</span>
                                        </label>
                                        <label className="flex items-center gap-3">
                                            <input
                                                type="radio"
                                                name="visa"
                                                value="Non Acquis"
                                                checked={visaAcquis === 'Non Acquis'}
                                                onChange={(e) => handleVisaChange(e.target.value)}
                                                className="w-4 h-4 text-blue-600"
                                            />
                                            <span>Non Acquis</span>
                                        </label>
                                    </div>

                                    {/* Bouton d'importation */}
                                    {showUploadButton && (
                                        <div className="mb-6">
                                            <label className="flex items-center gap-3 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer">
                                                <Upload size={20} />
                                                <span>Importer Visa de bon de Commande</span>
                                                <input
                                                    type="file"
                                                    accept=".pdf,.jpg,.jpeg,.png"
                                                    onChange={handleFileImport}
                                                    className="hidden"
                                                />
                                            </label>
                                            {visaFile && (
                                                <p className="mt-2 text-sm text-gray-600">
                                                    Fichier sélectionné: {visaFile.name}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {/* Bouton d'envoi */}
                                    {showSendButton && (
                                        <button
                                            onClick={submitDemande}
                                            disabled={loading}
                                            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                                        >
                                            <Send size={20} />
                                            {loading ? 'Envoi en cours...' : 'Envoyer'}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DemandeReparation;
