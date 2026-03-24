import React, { useState, useEffect } from 'react';
import { 
    Search,
    Filter,
    Eye,
    CheckCircle,
    Clock,
    AlertCircle,
    Wrench,
    FileText,
    Calendar,
    Car,
    Settings,
    ArrowLeft,
    Download,
    CheckSquare,
    Bell
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import jsPDF from 'jspdf';
const SuiviDossiers = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('recensement');
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // États pour les recensements
    const [recensements, setRecensements] = useState([]);
    const [statsRecensement, setStatsRecensement] = useState({
        total: 0,
        ceMois: 0,
        nombreMinisteres: 0,
        enAttente: 0
    });
    
    // États pour les constatations
    const [constatations, setConstatations] = useState([]);
    const [statsConstatations, setStatsConstatations] = useState({
        total: 0,
        aReparer: 0,
        aRemplacer: 0,
        enCours: 0
    });
    
    // États pour les réparations
    const [reparations, setReparations] = useState([]);
    const [statsReparations, setStatsReparations] = useState({
        total: 0,
        enAttente: 0,
        reparees: 0,
        enCours: 0
    });
    
    // États pour les notifications
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);
    const [selectedDemande, setSelectedDemande] = useState(null);
    const [showDemandeModal, setShowDemandeModal] = useState(false);
    const [showRejetModal, setShowRejetModal] = useState(false);
    const [motifRejet, setMotifRejet] = useState('');
    
    // États pour le modal de validation
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [selectedReparation, setSelectedReparation] = useState(null);
    const [showAttestationButton, setShowAttestationButton] = useState(false);
    
    // Fonction pour ouvrir le modal de validation
    const handleOpenValidationModal = (reparation) => {
        setSelectedReparation(reparation);
        setShowValidationModal(true);
        setShowAttestationButton(false);
    };
    // Fonction pour valider la réparation
    const handleValidateReparationInModal = async () => {
        try {
            await axios.put(`/api/vehicules/reparations/${selectedReparation.id}/valider`);
            
            // Mettre à jour l'état local
            setSelectedReparation({
                ...selectedReparation,
                statut_reparation: 'terminee'
            });
            setShowAttestationButton(true);
            
            // Rafraîchir les données
            fetchAllData();
            
            alert('Réparation validée avec succès');
        } catch (error) {
            console.error('Erreur lors de la validation:', error);
            alert('Erreur lors de la validation de la réparation');
        }
    };
    // Fonction pour générer l'attestation PDF
    const generateAttestationPDF = () => {
        if (!selectedReparation) return;
        const doc = new jsPDF();
        
        // Configuration des polices
        doc.setFont('helvetica');
        
        // Titre
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('ATTESTATION DE REPARATION', 105, 30, { align: 'center' });
        
        // Corps du texte
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        
        const texte = `Le Chef de Bureau de Suivi et de Contrôle des Véhicules Administratifs Haute Matsiatra Fianarantsoa atteste par la présente que le montage des pièces nécessaires à l'entretien et reparation de la voiture administrative immatriculée: ${selectedReparation.im_vehicule}, marque: ${selectedReparation.marque_vehicule}, appartenant au ${selectedReparation.ministere} a été effectué par notre service.
En foi de quoi, la présente attestation est délivrée pour servir et valoir ce que de droit.
Fianarantsoa, le ${new Date().toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })}`;
        
        // Ajouter le texte avec retour à la ligne automatique
        const lignes = doc.splitTextToSize(texte, 170);
        doc.text(lignes, 20, 50);
        
        // Espace pour la signature
        doc.setFontSize(12);
        doc.text('Le Chef de Bureau', 105, 200, { align: 'center' });
        
        // Sauvegarder le PDF
        doc.save(`Attestation_Reparation_${selectedReparation.im_vehicule}_${new Date().toISOString().split('T')[0]}.pdf`);
        
        // Fermer le modal
        setShowValidationModal(false);
        setSelectedReparation(null);
        setShowAttestationButton(false);
    };
    // Fonction pour fermer le modal
    const handleCloseModal = () => {
        setShowValidationModal(false);
        setSelectedReparation(null);
        setShowAttestationButton(false);
    };

    useEffect(() => {
        fetchAllData();
        fetchNotifications();
    }, []);

    // Fonctions pour les notifications
    const fetchNotifications = async () => {
        try {
            const response = await axios.get('/api/notifications');
            setNotifications(response.data);
            
            // Compter les notifications non lues
            const unreadResponse = await axios.get('/api/notifications/non-lues');
            setUnreadCount(unreadResponse.data.count);
        } catch (error) {
            console.error('Erreur lors de la récupération des notifications:', error);
        }
    };

    const markNotificationAsRead = async (notificationId) => {
        try {
            await axios.put(`/api/notifications/${notificationId}/lue`);
            fetchNotifications(); // Rafraîchir la liste
        } catch (error) {
            console.error('Erreur lors du marquage de la notification:', error);
        }
    };

    const fetchDemandeReparation = async (id) => {
        try {
            const response = await axios.get(`/api/vehicules/demandes-reparation/${id}`);
            setSelectedDemande(response.data);
            setShowDemandeModal(true);
        } catch (error) {
            console.error('Erreur lors de la récupération de la demande:', error);
        }
    };

    const handleApprouver = async () => {
        if (!selectedDemande) return;
        
        try {
            await axios.put(`/api/vehicules/demandes-reparation/${selectedDemande.id}/approuver`);
            alert('Demande approuvée avec succès!');
            setShowDemandeModal(false);
            setSelectedDemande(null);
            fetchNotifications(); // Rafraîchir les notifications
        } catch (error) {
            console.error('Erreur lors de l\'approbation:', error);
            alert('Erreur lors de l\'approbation');
        }
    };

    const handleRejeter = async () => {
        if (!selectedDemande || !motifRejet.trim()) {
            alert('Veuillez saisir un motif de rejet');
            return;
        }
        
        try {
            await axios.put(`/api/vehicules/demandes-reparation/${selectedDemande.id}/rejeter`, {
                motif_rejet: motifRejet
            });
            alert('Demande rejetée avec succès!');
            setShowRejetModal(false);
            setShowDemandeModal(false);
            setSelectedDemande(null);
            setMotifRejet('');
            fetchNotifications(); // Rafraîchir les notifications
        } catch (error) {
            console.error('Erreur lors du rejet:', error);
            alert('Erreur lors du rejet');
        }
    };

    const viewVisaFile = (filename) => {
        if (filename) {
            window.open(`/api/vehicules/visa-file/${filename}`, '_blank');
        }
    };

    const fetchAllData = async () => {
        setLoading(true);
        try {
            // Récupérer toutes les données en parallèle
            const [recensementRes, constatationsRes, reparationsRes] = await Promise.all([
                axios.get('/api/vehicules/recensements/stats'),
                axios.get('/api/vehicules/constatations/stats'),
                axios.get('/api/vehicules/reparations/stats')
            ]);

            console.log('Constatations response:', constatationsRes.data);

            setRecensements(recensementRes.data.recensements || []);
            setStatsRecensement(recensementRes.data.stats || statsRecensement);

            setConstatations(constatationsRes.data.constatations || []);
            setStatsConstatations(constatationsRes.data.stats || statsConstatations);

            setReparations(reparationsRes.data.reparations || []);
            setStatsReparations(reparationsRes.data.stats || statsReparations);

        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleValidateReparation = async (reparationId) => {
        try {
            await axios.put(`/api/vehicules/reparations/${reparationId}/valider`);
            // Mettre à jour la liste des réparations
            fetchAllData();
            alert('Réparation validée avec succès');
        } catch (error) {
            console.error('Erreur lors de la validation:', error);
            alert('Erreur lors de la validation de la réparation');
        }
    };

    const generateAttestation = async (reparationId) => {
        try {
            const response = await axios.get(`/api/vehicules/reparations/${reparationId}/attestation`, {
                responseType: 'blob'
            });

            // Créer un lien pour télécharger le PDF
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `attestation_reparation_${reparationId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Erreur lors de la génération de l\'attestation:', error);
            alert('Erreur lors de la génération de l\'attestation');
        }
    };

    // Composants pour chaque onglet
    const RecensementTab = () => (
        <div className="space-y-6">
            {/* Statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-600 text-sm">Total véhicules</p>
                            <p className="text-2xl font-bold text-blue-800">{statsRecensement.total}</p>
                        </div>
                        <Car className="w-8 h-8 text-blue-500" />
                    </div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-600 text-sm">Ce mois</p>
                            <p className="text-2xl font-bold text-green-800">{statsRecensement.ceMois}</p>
                        </div>
                        <Calendar className="w-8 h-8 text-green-500" />
                    </div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-600 text-sm">Ministères</p>
                            <p className="text-2xl font-bold text-purple-800">{statsRecensement.nombreMinisteres}</p>
                        </div>
                        <Settings className="w-8 h-8 text-purple-500" />
                    </div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-orange-600 text-sm">En attente</p>
                            <p className="text-2xl font-bold text-orange-800">{statsRecensement.enAttente}</p>
                        </div>
                        <Clock className="w-8 h-8 text-orange-500" />
                    </div>
                </div>
            </div>
            {/* Tableau des recensements */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold">Historique des recensements</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-4 py-3 text-left">Date</th>
                                <th className="px-4 py-3 text-left">Ministère</th>
                                <th className="px-4 py-3 text-left">Marque</th>
                                <th className="px-4 py-3 text-left">Modèle</th>
                                <th className="px-4 py-3 text-left">Immatriculation</th>
                                <th className="px-4 py-3 text-left">VIN</th>
                                <th className="px-4 py-3 text-left">Statut</th>
                                <th className="px-4 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {recensements.map((item) => (
                                <tr key={item.id_vehicule} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                        {item.date_recensement ?
                                            new Date(item.date_recensement).toLocaleDateString('fr-FR') :
                                            'Non définie'
                                        }
                                    </td>
                                    <td className="px-4 py-3">{item.ministere || '-'}</td>
                                    <td className="px-4 py-3">{item.marque_vehicule || '-'}</td>
                                    <td className="px-4 py-3">{item.modele_vehicule || '-'}</td>
                                    <td className="px-4 py-3">{item.im_vehicule || '-'}</td>
                                    <td className="px-4 py-3 font-mono text-xs">{item.vin_vehicule || '-'}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${item.status_recense === 'OK' ? 'bg-green-100 text-green-800' :
                                            item.status_recense === 'en_attente' ? 'bg-orange-100 text-orange-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                            {item.status_recense === 'OK' ? 'Validé' :
                                                item.status_recense === 'en_attente' ? 'En attente' :
                                                    'Non défini'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <button className="text-blue-600 hover:text-blue-800">
                                            <Eye size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const ConstatationsTab = () => (
        <div className="space-y-6">
            {/* Statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-red-600 text-sm">Total constatations</p>
                            <p className="text-2xl font-bold text-red-800">{statsConstatations.total}</p>
                        </div>
                        <AlertCircle className="w-8 h-8 text-red-500" />
                    </div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-yellow-600 text-sm">À réparer</p>
                            <p className="text-2xl font-bold text-yellow-800">{statsConstatations.aReparer}</p>
                        </div>
                        <Wrench className="w-8 h-8 text-yellow-500" />
                    </div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-orange-600 text-sm">À remplacer</p>
                            <p className="text-2xl font-bold text-orange-800">{statsConstatations.aRemplacer}</p>
                        </div>
                        <Car className="w-8 h-8 text-orange-500" />
                    </div>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-600 text-sm">En cours</p>
                            <p className="text-2xl font-bold text-blue-800">{statsConstatations.enCours}</p>
                        </div>
                        <Clock className="w-8 h-8 text-blue-500" />
                    </div>
                </div>
            </div>

            {/* Tableau des constatations */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold">Constatations en cours</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-4 py-3 text-left">Date</th>
                                <th className="px-4 py-3 text-left">Véhicule</th>
                                <th className="px-4 py-3 text-left">Système</th>
                                <th className="px-4 py-3 text-left">Défaillance</th>
                                <th className="px-4 py-3 text-left">Priorité</th>
                                <th className="px-4 py-3 text-left">Statut</th>
                                <th className="px-4 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {constatations.length > 0 ? (
                                constatations.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            {new Date(item.date_constatation).toLocaleDateString('fr-FR')}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div>
                                                <p className="font-medium">{item.marque_vehicule} {item.modele_vehicule}</p>
                                                <p className="text-xs text-gray-500">{item.im_vehicule}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">{item.systeme}</td>
                                        <td className="px-4 py-3">{item.defaillance}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${item.priorite === '01' ? 'bg-red-100 text-red-800' :
                                                item.priorite === '02' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-green-100 text-green-800'
                                                }`}>
                                                {item.priorite}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${item.statut === 'en_cours' ? 'bg-blue-100 text-blue-800' :
                                                item.statut === 'a_reparer' ? 'bg-yellow-100 text-yellow-800' :
                                                    item.statut === 'a_remplacer' ? 'bg-orange-100 text-orange-800' :
                                                        'bg-gray-100 text-gray-800'
                                                }`}>
                                                {item.statut?.replace('_', ' ') || 'En attente'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <button className="text-blue-600 hover:text-blue-800 mr-2">
                                                <Eye size={16} />
                                            </button>
                                            <button className="text-green-600 hover:text-green-800">
                                                <FileText size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="px-4 py-8 text-center text-gray-500">
                                        Aucune constatation trouvée. Les données de constatation ne s'affichent pas car l'API retourne un tableau vide.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const ReparationsTab = () => (
        <div className="space-y-6">
            {/* Statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-600 text-sm">Total demandes</p>
                            <p className="text-2xl font-bold text-blue-800">{statsReparations.total}</p>
                        </div>
                        <FileText className="w-8 h-8 text-blue-500" />
                    </div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-orange-600 text-sm">En attente</p>
                            <p className="text-2xl font-bold text-orange-800">{statsReparations.enAttente}</p>
                        </div>
                        <Clock className="w-8 h-8 text-orange-500" />
                    </div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-yellow-600 text-sm">En cours</p>
                            <p className="text-2xl font-bold text-yellow-800">{statsReparations.enCours}</p>
                        </div>
                        <Wrench className="w-8 h-8 text-yellow-500" />
                    </div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-600 text-sm">Réparées</p>
                            <p className="text-2xl font-bold text-green-800">{statsReparations.reparees}</p>
                        </div>
                        <CheckCircle className="w-8 h-8 text-green-500" />
                    </div>
                </div>
            </div>

            {/* Tableau des réparations */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold">Flux de réparation</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-4 py-3 text-left">Date demande</th>
                                <th className="px-4 py-3 text-left">Véhicule</th>
                                <th className="px-4 py-3 text-left">État général</th>
                                <th className="px-4 py-3 text-left">Visa acquis</th>
                                <th className="px-4 py-3 text-left">Statut</th>
                                <th className="px-4 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {reparations.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                        {new Date(item.date_demande).toLocaleDateString('fr-FR')}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <p className="font-medium">{item.marque_vehicule} {item.modele_vehicule}</p>
                                            <p className="text-xs text-gray-500">{item.im_vehicule}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${item.etat_general === 'bon' ? 'bg-green-100 text-green-800' :
                                            item.etat_general === 'moyen' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-red-100 text-red-800'
                                            }`}>
                                            {item.etat_general}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${item.visa_acquis === 'oui' ? 'bg-green-100 text-green-800' :
                                            'bg-red-100 text-red-800'
                                            }`}>
                                            {item.visa_acquis}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${item.statut_reparation === 'terminee' ? 'bg-green-100 text-green-800' :
                                            item.statut_reparation === 'en_cours' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-orange-100 text-orange-800'
                                            }`}>
                                            {item.statut_reparation === 'terminee' ? 'Réparée' :
                                                item.statut_reparation === 'en_cours' ? 'En cours' : 'En attente'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <button className="text-blue-600 hover:text-blue-800" title="Consulter">
                                                <Eye size={16} />
                                            </button>
                                            {item.statut_reparation !== 'terminee' && (
                                                <button
                                                    className="text-green-600 hover:text-green-800"
                                                    title="Réparation OK"
                                                    onClick={() => handleOpenValidationModal(item)}
                                                >
                                                    <CheckSquare size={16} />
                                                </button>
                                            )}
                                            {item.statut_reparation === 'terminee' && (
                                                <button
                                                    className="text-purple-600 hover:text-purple-800"
                                                    title="Générer attestation"
                                                    onClick={() => generateAttestation(item.id)}
                                                >
                                                    <Download size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement des données...</p>

        {/* Onglets de navigation */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
            <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('recensement')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'recensement'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Car size={16} />
                            Recensement
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveTab('constatations')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'constatations'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <AlertCircle size={16} />
                            Constatations
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveTab('reparations')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'reparations'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Wrench size={16} />
                            Flux de Réparation
                        </div>
                    </button>
                </nav>
            </div>
        </div>

        {/* Contenu de l'onglet actif */}
        <div className="bg-white rounded-lg shadow-sm p-6">
            {activeTab === 'recensement' && <RecensementTab />}
            {activeTab === 'constatations' && <ConstatationsTab />}
            {activeTab === 'reparations' && <ReparationsTab />}
        </div>
    </div>
    
    {/* Modal pour les demandes de réparation */}
    {showDemandeModal && selectedDemande && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">
                        Détails de la demande de réparation
                    </h2>
                    <button
                        onClick={() => setShowDemandeModal(false)}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Informations du véhicule */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h3 className="font-semibold text-lg mb-3 text-gray-700">Informations du véhicule</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="font-medium text-gray-600">VIN:</span>
                            <p className="text-gray-800">{selectedDemande.vin_vehicule}</p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">Immatriculation:</span>
                            <p className="text-gray-800">{selectedDemande.im_vehicule}</p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">Marque:</span>
                            <p className="text-gray-800">{selectedDemande.marque_vehicule}</p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">Modèle:</span>
                            <p className="text-gray-800">{selectedDemande.modele_vehicule}</p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">État général:</span>
                            <p className="text-gray-800">{selectedDemande.etat_general}</p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">Ministère:</span>
                            <p className="text-gray-800">{selectedDemande.ministere}</p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">Visa acquis:</span>
                            <p className="text-gray-800">{selectedDemande.visa_acquis}</p>
                        </div>
                        {selectedDemande.visa_file_name && (
                            <div>
                                <span className="font-medium text-gray-600">Fichier visa:</span>
                                <button
                                    onClick={() => viewVisaFile(selectedDemande.visa_file_name)}
                                    className="text-blue-600 hover:text-blue-800 underline ml-2"
                                >
                                    Voir le fichier
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Boutons d'action */}
                <div className="flex justify-end gap-3">
                    <button
                        onClick={() => setShowDemandeModal(false)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                        Fermer
                    </button>
                    <button
                        onClick={() => setShowRejetModal(true)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                        Rejeter
                    </button>
                    <button
                        onClick={handleApprouver}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                        Approuver
                    </button>
                </div>
            </div>
        </div>
    )}

    {/* Modal de rejet */}
    {showRejetModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h3 className="text-lg font-semibold mb-4">Motif de rejet</h3>
                <textarea
                    value={motifRejet}
                    onChange={(e) => setMotifRejet(e.target.value)}
                    placeholder="Veuillez saisir le motif du rejet..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows="4"
                />
                <div className="flex justify-end gap-3 mt-4">
                    <button
                        onClick={() => setShowRejetModal(false)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                        Annuler
                    </button>
                    <button
                        onClick={handleRejeter}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                        Confirmer le rejet
                    </button>
                </div>
            </div>
        </div>
    )}
    
    {showValidationModal && selectedReparation && (
        <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={handleCloseModal}
        >
            <div
                className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">
                        Validation de Réparation
                    </h2>
                    <button
                        onClick={handleCloseModal}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Informations du véhicule */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h3 className="font-semibold text-lg mb-3 text-gray-700">Informations du véhicule</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="font-medium text-gray-600">Immatriculation:</span>
                            <p className="text-gray-800">{selectedReparation.im_vehicule}</p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">Marque/Modèle:</span>
                            <p className="text-gray-800">{selectedReparation.marque_vehicule} {selectedReparation.modele_vehicule}</p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">Ministère:</span>
                            <p className="text-gray-800">{selectedReparation.ministere}</p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">État général:</span>
                            <p className="text-gray-800">{selectedReparation.etat_general}</p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">Date de demande:</span>
                            <p className="text-gray-800">
                                {new Date(selectedReparation.date_demande).toLocaleDateString('fr-FR')}
                            </p>
                        </div>
                        <div>
                            <span className="font-medium text-gray-600">Visa acquis:</span>
                            <p className="text-gray-800">{selectedReparation.visa_acquis}</p>
                        </div>
                    </div>
                </div>

                {/* Boutons d'action */}
                <div className="flex justify-end gap-3">
                    <button
                        onClick={handleCloseModal}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                        Annuler
                    </button>

                    {!showAttestationButton ? (
                        <button
                            onClick={handleValidateReparationInModal}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                        >
                            <CheckSquare size={16} />
                            Réparation terminée
                        </button>
                    ) : (
                        <button
                            onClick={generateAttestationPDF}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                        >
                            <Download size={16} />
                            Générer Attestation de Réparation
                        </button>
                    )}
                </div>
            </div>
        </div>
    )}
};

export default SuiviDossiers;