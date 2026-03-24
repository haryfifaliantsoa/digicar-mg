import React, { useState, useEffect } from 'react';
import { X, Printer, Search, Bell, PlusCircle, FileText, Car, Mail, Phone, MapPin, Edit, Trash2, Eye, MoreVertical, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import jsPDF from 'jspdf';
import minrepLogo from '../../image/minrep.png';

const QuitusDashboard = () => {
    // États pour le modal de génération de quitus
    const [showModal, setShowModal] = useState(false);
    const [searchMinistere, setSearchMinistere] = useState('');
    const [searchAnnee, setSearchAnnee] = useState('');
    const [vehiculesFiltres, setVehiculesFiltres] = useState([]);
    const [loadingVehicules, setLoadingVehicules] = useState(false);
    const [searchPerformed, setSearchPerformed] = useState(false);

    // Fonction pour rechercher les véhicules par ministère et année
    const searchVehiculesForQuitus = async () => {
        if (!searchMinistere.trim() || !searchAnnee.trim()) {
            alert('Veuillez remplir le ministère et l\'année');
            return;
        }

        setLoadingVehicules(true);
        try {
            const response = await axios.get(`/api/vehicules/quitus/search`, {
                params: {
                    ministere: searchMinistere,
                    annee: searchAnnee
                }
            });
            setVehiculesFiltres(response.data);
            setSearchPerformed(true);
        } catch (error) {
            console.error('Erreur lors de la recherche:', error);
            setVehiculesFiltres([]);
            alert('Aucun véhicule trouvé pour ces critères');
        } finally {
            setLoadingVehicules(false);
        }
    };

    // Fonction pour générer le PDF
    const generateQuitusPDF = async () => {
        if (vehiculesFiltres.length === 0) {
            alert('Aucun véhicule à imprimer');
            return;
        }

        const doc = new jsPDF();
        const dateActuelle = new Date().toLocaleDateString('fr-FR');

        // Configuration du document
        doc.setFont('Times New Roman');

        // Logo centré en haut
        try {
            doc.addImage(minrepLogo, 'PNG', 85, 10, 40, 40);
        } catch (error) {
            console.log('Erreur lors de l\'ajout du logo:', error);
        }

        // En-tête administratif (colonne gauche)
        doc.setFontSize(10);
        const leftColX = 20;
        let yPosition = 25;
        
        doc.text('MINISTERE DE L\'ECONOMIE', leftColX, yPosition, { align: 'left' });
        yPosition += 5;
        doc.text('ET DES FINANCES', leftColX, yPosition, { align: 'left' });
        yPosition += 5;
        doc.text('SECRETARIAT GENERAL', leftColX, yPosition, { align: 'left' });
        yPosition += 5;
        doc.text('DIRECTION GENERALE DU BUDGET', leftColX, yPosition, { align: 'left' });
        yPosition += 5;
        doc.text('ET DES FINANCES', leftColX, yPosition, { align: 'left' });
        yPosition += 5;
        doc.text('DIRECTION DU BUDGET', leftColX, yPosition, { align: 'left' });
        yPosition += 5;
        doc.setFont('Times New Roman', 'bold');
        doc.text('SERVICE REGIONAL DU BUDGET', leftColX, yPosition, { align: 'left' });
        yPosition += 5;
        doc.text('Haute Matsiatra', leftColX, yPosition, { align: 'left' });
        doc.setFont('Times New Roman', 'normal');
        yPosition += 8;
        doc.text('---oOo---', leftColX, yPosition, { align: 'left' });
        yPosition += 8;
        doc.setFontSize(9);
        doc.text('N°0726-2023/MEF/SG/DGFAG/DB/SRB.HM/Div.PE/BSCVA.', leftColX, yPosition, { align: 'left' });

        // Titre
        doc.setFontSize(14);
        doc.setFont('Times New Roman', 'bold');
        doc.text('Quitus de recensement des véhicules administratifs', 105, 90, { align: 'center' });
        
        // Souligner le titre
        const titleWidth = doc.getTextWidth('Quitus de recensement des véhicules administratifs');
        doc.line(105 - titleWidth/2, 91, 105 + titleWidth/2, 91);
        doc.setFont('Times New Roman', 'normal');

        // Corps du texte
        doc.setFontSize(12);
        const texte1 = `Le Chef de Service Régional du Budget atteste que le ministère/direction ou service du: ${searchMinistere}`;
        const texte2 = `a déposé les dossiers du recensement des véhicules Administratifs pour l'année ${searchAnnee - 1}.`;
        const texte3 = `Les véhicules Administratifs déclarés sont arrêtés au nombre de: ${vehiculesFiltres.length}.`;

        yPosition = 110;
        doc.text(texte1, 20, yPosition);
        yPosition += 10;
        doc.text(texte2, 20, yPosition);
        yPosition += 15;
        doc.text(texte3, 20, yPosition);

        // Date et signature
        yPosition += 10;
        doc.text(`Fait à Fianarantsoa, le ${dateActuelle}`, 190, yPosition, { align: 'right' });
        
        yPosition += 10;
        doc.text('P. Le CHEF DE SERVICE REGIONAL DU BUDGET', 190, yPosition, { align: 'right' });
        yPosition += 10;
        doc.text('Po le Chef de Bureau du Suivi et du Contrôle des Véhicules Administratifs', 190, yPosition, { align: 'right' });

        // Sauvegarder le PDF
        const fileName = `Quitus_Recensement_${searchMinistere}_${searchAnnee}.pdf`;
        doc.save(fileName);

        // Sauvegarder en base de données
        try {
            await axios.post('/api/vehicules/quitus/save', {
                ministere: searchMinistere,
                annee: parseInt(searchAnnee),
                nombre_vehicules: vehiculesFiltres.length,
                fichier_pdf_name: fileName
            });
            console.log('Quitus sauvegardé en base de données');
        } catch (error) {
            console.error('Erreur lors de la sauvegarde du quitus:', error);
        }

        // Fermer le modal après génération
        setShowModal(false);
        resetModal();
    };


    // Fonction pour réinitialiser le modal
    const resetModal = () => {
        setSearchMinistere('');
        setSearchAnnee('');
        setVehiculesFiltres([]);
        setSearchPerformed(false);
    };



    const navigate = useNavigate();
    const [constatations, setConstatations] = useState([]);
    const [loading, setLoading] = useState(true);

    // États pour les PV générés
    const [pvGeneres, setPvGeneres] = useState([]);
    const [loadingPVs, setLoadingPVs] = useState(true);
    const [searchPV, setSearchPV] = useState('');

    // Récupérer toutes les constatations
    useEffect(() => {
        const fetchConstatations = async () => {
            try {
                const response = await axios.get('/api/vehicules/constatations/all');
                setConstatations(response.data);
            } catch (error) {
                console.error('Erreur lors de la récupération des constatations:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchConstatations();
    }, []);
    // Récupérer les PV générés
    useEffect(() => {
        const fetchPVs = async () => {
            try {
                const response = await axios.get('/api/vehicules/pv-generes');
                setPvGeneres(response.data);
            } catch (error) {
                console.error('Erreur lors de la récupération des PV:', error);
            } finally {
                setLoadingPVs(false);
            }
        };
        fetchPVs();
    }, []);

    // Filtrer les PV par recherche
    const filteredPVs = pvGeneres.filter(pv =>
        pv.type_pv === 'constatation' &&
        pv.vin_vehicule.toLowerCase().includes(searchPV.toLowerCase())
    );
    // Fonction pour afficher un PV
    const viewPV = (pv) => {
        // Ouvrir le PDF dans un nouvel onglet
        const pdfWindow = window.open('', '_blank');

        // Créer le contenu HTML pour afficher le PDF
        const pdfContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>${pv.nom_fichier}</title>
            <style>
                body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
                .header { text-align: center; margin-bottom: 30px; }
                .vehicle-info { margin-bottom: 30px; }
                table { border-collapse: collapse; width: 100%; margin-bottom: 20px; }
                th, td { border: 1px solid #000; padding: 8px; text-align: left; }
                th { background-color: #f0f0f0; }
                .center { text-align: center; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>PROCES VERBAL DE CONSTATATION TECHNIQUE</h1>
                <h2>MINISTERE DE L'ECONOMIE ET DES FINANCES</h2>
            </div>
            
            <div class="vehicle-info">
                <h3>Informations du véhicule</h3>
                <table>
                    <tr><td><strong>Marque:</strong></td><td>${pv.marque_vehicule || ''}</td></tr>
                    <tr><td><strong>Modèle:</strong></td><td>${pv.modele_vehicule || ''}</td></tr>
                    <tr><td><strong>VIN:</strong></td><td>${pv.vin_vehicule}</td></tr>
                    <tr><td><strong>Immatriculation:</strong></td><td>${pv.im_vehicule || 'N/A'}</td></tr>
                </table>
            </div>
            
            <div>
                <h3>Défaillances constatées</h3>
                <p>Date de génération: ${new Date(pv.date_generation).toLocaleDateString('fr-FR')}</p>
            </div>
        </body>
        </html>
    `;

        pdfWindow.document.write(pdfContent);
        pdfWindow.document.close();
    };

    // Fonction pour défiler vers la section PROCES VERBAUX
    const scrollToPVSection = () => {
        const pvSection = document.getElementById('proces-verbaux-section');
        if (pvSection) {
            pvSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    };

    return (
        <div>
            {/* 1. HEADER / SEARCH BAR */}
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

            <div className='max-w-7xl mx-auto px-8 mt-8'>
                {/* Header */}
                <header className="mb-8">
                    <h1 className="text-2xl font-bold border-b-2 border-blue-600 inline-block pb-1 mb-6">
                        Documents & Procès-Verbaux
                    </h1>

                    <div className="flex flex-col gap-4">
                        <h2 className="text-blue-800 font-semibold text-lg">Les Quitus de recensement</h2>

                        <div className="flex gap-4 items-center">
                            <div className="flex items-center gap-2">
                                <label className="text-sm text-gray-600">Année</label>
                                <select className="border rounded px-3 py-1 bg-white outline-none focus:ring-2 focus:ring-blue-400">
                                    <option>Tout</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-2">
                                <label className="text-sm text-gray-600">Ministère</label>
                                <select className="border rounded px-3 py-1 bg-white outline-none focus:ring-2 focus:ring-blue-400">
                                    <option>MinSANP (Ministère de la Santé Publique)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="flex gap-8">
                    {/* Première carte - Quitus */}
                    <div className="flex-1">
                        <div className="relative overflow-hidden rounded-xl shadow-lg flex max-w-2xl h-64 bg-[#1e293b]">
                            {/* Titre dans la carte */}
                            <div className="absolute top-0 left-0 right-0 z-20 p-4 bg-linear-to-b from-black/50 to-transparent">
                                <h2 className="text-2xl font-bold text-white tracking-wider drop-shadow-lg">QUITUS DE <p className="text-yellow-500">RECENSEMENT</p></h2>
                            </div>

                            {/* Image/Decoration Area */}
                            <div className="w-1/2 relative">
                                <img
                                    src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80&w=500"
                                    alt="Background"
                                    className="object-cover h-full w-full opacity-60"
                                />
                                <div className="absolute inset-0 bg-linear-to-r from-transparent to-[#1e293b]"></div>
                            </div>

                            {/* Buttons Area */}
                            <div className="w-1/2 flex flex-col justify-center gap-4 p-6 z-25">
                                <button
                                    onClick={() => setShowModal(true)}
                                    className="flex items-center gap-3 bg-white text-gray-800 px-4 py-2 rounded-md hover:bg-gray-100 transition-colors shadow-md"
                                >
                                    <FileText className="text-yellow-500 w-5 h-5" />
                                    <span className="font-medium text-sm">Générer un nouveau Quitus</span>
                                </button>

                                <button
                                    onClick={() => navigate('/liste-quitus')}
                                    className="flex items-center gap-3 bg-[#3b5998] text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow-md"
                                >
                                    <FileText className="text-yellow-500 w-5 h-5" />
                                    <span className="font-medium text-sm">Consulter les Quitus générés</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Nouvelle carte - Constatation visuelle et PV */}
                    <div className="flex-1">
                        <div className="relative overflow-hidden rounded-xl shadow-lg flex max-w-2xl h-64 bg-[#1e293b]">
                            {/* Titre dans la carte */}
                            <div className="absolute top-0 left-0 right-0 z-20 p-4 bg-gradient-to-b from-black/50 to-transparent">
                                <h2 className="text-2xl font-bold text-white tracking-wider drop-shadow-lg">CONSTATATION <p className="text-yellow-500">TECHNIQUE</p></h2>
                            </div>

                            {/* Image/Decoration Area */}
                            <div className="w-1/2 relative">
                                <img
                                    src="../../image/constatation.png"
                                    alt="Background"
                                    className="object-cover h-full w-full opacity-60"
                                />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#1e293b]"></div>
                            </div>

                            {/* Buttons Area */}
                            <div className="w-1/2 flex flex-col justify-center gap-4 p-6 z-25">
                                <button
                                    onClick={() => navigate('/constatation-visuelle')}
                                    className="flex items-center gap-3 bg-white text-gray-800 px-4 py-2 rounded-md hover:bg-gray-100 transition-colors shadow-md"
                                >
                                    <FileText className="text-yellow-500 w-5 h-5" />
                                    <span className="font-medium text-sm">Effectuer une constatation visuelle</span>
                                </button>

                                <button
                                    onClick={scrollToPVSection}
                                    className="flex items-center gap-3 bg-[#3b5998] text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow-md"
                                >
                                    <FileText className="text-yellow-500 w-5 h-5" />
                                    <span className="font-medium text-sm">Procès verbaux générés</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Actions */}
                    <div className="w-80 border-l pl-8">
                        <button
                            onClick={() => navigate('/recensement')}
                            className="w-full bg-gradient-to-r from-[#9a844d] to-[#25395f] text-white py-4 rounded-lg shadow-md font-semibold hover:opacity-90 transition-opacity mb-4"
                        >
                            Nouvelle fiche d'enquête
                        </button>

                        <div className="flex gap-3 text-sm text-gray-600 bg-gray-100 p-4 rounded-lg">
                            <Info className="w-8 h-8 text-gray-800 flex-shrink-0" />
                            <p>
                                Vous pouvez créer une nouvelle fiche d'enquête manuellement ou bien générer une fiche à partir d'un Caneva déjà rempli.
                            </p>
                        </div>
                    </div>
                </div>
                {/* Tableau Historique des constatations */}
                <div className="mt-12">
                    <h3 className="text-xl font-bold border-b-2 border-blue-600 inline-block pb-1 mb-6">
                        Historique des dernières constatations visuelles
                    </h3>

                    <div className="bg-white rounded-lg shadow-md overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-100 border-b">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Modèle</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">VIN</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Immatriculation</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Date de constatation</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Observation du véhicule</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                                                Chargement des constatations...
                                            </td>
                                        </tr>
                                    ) : constatations.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                                                Aucune constatation enregistrée pour le moment.
                                            </td>
                                        </tr>
                                    ) : (
                                        constatations.map((constatation, index) => (
                                            <tr key={index} className="hover:bg-gray-50">
                                                <td className="px-4 py-3">
                                                    {constatation.marque_vehicule} {constatation.modele_vehicule}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs">
                                                    {constatation.vin_vehicule}
                                                </td>
                                                <td className="px-4 py-3 font-medium">
                                                    {constatation.im_vehicule}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {new Date(constatation.date_constatation).toLocaleDateString('fr-FR')}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="max-w-xs">
                                                        {constatation.observations.slice(0, 2).map((obs, i) => (
                                                            <div key={i} className="text-xs mb-1">
                                                                <span className="font-medium">{obs.systeme}:</span> {obs.defaillance}
                                                            </div>
                                                        ))}
                                                        {constatation.observations.length > 2 && (
                                                            <div className="text-xs text-gray-500">
                                                                +{constatation.observations.length - 2} autre(s)...
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => navigate(`/constatation-view/${constatation.vin_vehicule}`)}
                                                            className="flex items-center gap-1 bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600"
                                                        >
                                                            <Eye size={14} />
                                                            Consulter
                                                        </button>
                                                        <button
                                                            onClick={() => navigate(`/constatation-edit/${constatation.vin_vehicule}`)}
                                                            className="flex items-center gap-1 bg-yellow-500 text-white px-2 py-1 rounded text-xs hover:bg-yellow-600"
                                                        >
                                                            <Edit size={14} />
                                                            Modifier
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <br /><br />

                <div className="flex gap-8">
                    {/* Première carte - Quitus */}
                    <div className="flex-1">
                        <div className="relative overflow-hidden rounded-xl shadow-lg flex max-w-2xl h-64 bg-[#1e293b]">
                            {/* Titre dans la carte */}
                            <div className="absolute top-0 left-0 right-0 z-20 p-4 bg-linear-to-b from-black/50 to-transparent">
                                <h2 className="text-2xl font-bold text-white tracking-wider drop-shadow-lg">REPARATION DE <p className="text-blue-400">VEHICULE</p></h2>
                            </div>

                            {/* Image/Decoration Area */}
                            <div className="w-1/2 relative">
                                <img
                                    src="../../image/reparation.webp"
                                    alt="Background"
                                    className="object-cover h-full w-full opacity-60"
                                />
                                <div className="absolute inset-0 bg-linear-to-r from-transparent to-[#1e293b]"></div>
                            </div>

                            {/* Buttons Area */}
                            <div className="w-1/2 flex flex-col justify-center gap-4 p-6 z-25">
                                <button
                                    onClick={() => navigate('/demande-reparation')}
                                    className="flex items-center gap-3 bg-white text-gray-800 px-4 py-2 rounded-md hover:bg-gray-100 transition-colors shadow-md"
                                >
                                    <FileText className="text-yellow-500 w-5 h-5" />
                                    <span className="font-medium text-sm">Demander une réparation</span>
                                </button>

                                <button
                                    onClick={() => navigate()}
                                    className="flex items-center gap-3 bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 transition-colors shadow-md"
                                >
                                    <FileText className="text-[#3b5998] w-5 h-5" />
                                    <span className="font-medium text-sm">Attestations de réparation</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Nouvelle carte - Constatation visuelle et PV */}
                    <div className="flex-1">
                        <div className="relative overflow-hidden rounded-xl shadow-lg flex max-w-2xl h-64 bg-[#1e293b]">
                            {/* Titre dans la carte */}
                            <div className="absolute top-0 left-0 right-0 z-20 p-4 bg-gradient-to-b from-black/50 to-transparent">
                                <h2 className="text-2xl font-bold text-white tracking-wider drop-shadow-lg">ACHAT DE<p className="text-blue-400">VEHICULE</p></h2>
                            </div>

                            {/* Image/Decoration Area */}
                            <div className="w-1/2 relative">
                                <img
                                    src="../../image/reception.jpg"
                                    alt="Background"
                                    className="object-cover h-full w-full opacity-60"
                                />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#1e293b]"></div>
                            </div>

                            {/* Buttons Area */}
                            <div className="w-1/2 flex flex-col justify-center gap-4 p-6 z-25">
                                <button
                                    onClick={() => navigate('/achat-vehicule')}
                                    className="flex items-center gap-3 bg-white text-gray-800 px-4 py-2 rounded-md hover:bg-gray-100 transition-colors shadow-md"
                                >
                                    <FileText className="text-yellow-500 w-5 h-5" />
                                    <span className="font-medium text-sm">Procéder à un achat</span>
                                </button>

                                <button
                                    onClick={scrollToPVSection}
                                    className="flex items-center gap-3 bg-[#3b5998] text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow-md"
                                >
                                    <FileText className="text-yellow-500 w-5 h-5" />
                                    <span className="font-medium text-sm">Procès verbaux de réception</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Actions */}
                    <div className="w-80 border-l pl-8">
                        <button
                            onClick={() => navigate('/recensement')}
                            className="w-full bg-gradient-to-r from-[#9a844d] to-[#25395f] text-white py-4 rounded-lg shadow-md font-semibold hover:opacity-90 transition-opacity mb-4"
                        >
                            Nouvelle fiche d'enquête
                        </button>

                        <div className="flex gap-3 text-sm text-gray-600 bg-gray-100 p-4 rounded-lg">
                            <Info className="w-8 h-8 text-gray-800 flex-shrink-0" />
                            <p>
                                Vous pouvez créer une nouvelle fiche d'enquête manuellement ou bien générer une fiche à partir d'un Caneva déjà rempli.
                            </p>
                        </div>
                    </div>
                </div>


                {/* Section PROCES VERBAUX */}
                <div id="proces-verbaux-section" className="mt-12">
                    <h3 className="text-xl font-bold border-b-2 border-blue-600 inline-block pb-1 mb-6">
                        PROCES VERBAUX
                    </h3>

                    {/* Barre de recherche */}
                    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
                        <div className="flex gap-4 items-center">
                            <div className="flex-1">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder="Rechercher par N°VIN..."
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        value={searchPV}
                                        onChange={(e) => setSearchPV(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* PV de Constatation Technique */}
                    <div className="mb-8">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5" />
                            PV de Constatation Technique
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {loadingPVs ? (
                                <div className="col-span-full text-center py-8">
                                    <div className="text-gray-500">Chargement des PV...</div>
                                </div>
                            ) : filteredPVs.length === 0 ? (
                                <div className="col-span-full text-center py-8">
                                    <div className="text-gray-500">Aucun PV de constatation généré</div>
                                </div>
                            ) : (
                                filteredPVs.map((pv) => (
                                    <div key={pv.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-4">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1">
                                                <h5 className="font-semibold text-gray-800 text-sm mb-1">
                                                    {pv.marque_vehicule} {pv.modele_vehicule}
                                                </h5>
                                                <p className="text-xs text-gray-600 font-mono">
                                                    VIN: {pv.vin_vehicule}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    Immat: {pv.im_vehicule || 'N/A'}
                                                </p>
                                            </div>
                                            <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                                                PV
                                            </div>
                                        </div>

                                        <div className="text-xs text-gray-500 mb-3">
                                            Généré le: {new Date(pv.date_generation).toLocaleDateString('fr-FR')}
                                        </div>

                                        <button
                                            onClick={() => viewPV(pv)}
                                            className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded text-sm transition-colors"
                                        >
                                            <Eye size={14} />
                                            Afficher le PDF
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* PV de Réception Technique (vide pour l'instant) */}
                    <div className="mb-8">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5" />
                            PV de Réception Technique
                        </h4>

                        <div className="bg-gray-50 rounded-lg p-8 text-center">
                            <div className="text-gray-500">
                                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                <p>Aucun PV de réception technique généré pour l'instant</p>
                            </div>
                        </div>
                    </div>
                </div>


            </div>
            {/* Modal de génération de quitus */}
            {showModal && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-10 flex items-center justify-center z-50 backdrop-blur-md"
                    onClick={() => {
                        setShowModal(false);
                        resetModal();
                    }}
                >
                    <div
                        className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header du modal */}
                        <div className="flex items-center justify-between p-6 border-b">
                            <h2 className="text-xl font-bold text-gray-800">Générer un Quitus de récensement</h2>
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    resetModal();
                                }}
                                className="text-gray-500 hover:text-gray-700 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Contenu du modal */}
                        <div className="p-6">
                            {/* Section de recherche */}
                            <div className="mb-6">
                                <div className="flex gap-4 items-end">
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Ministère
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Rechercher un ministère..."
                                            value={searchMinistere}
                                            onChange={(e) => setSearchMinistere(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Année
                                        </label>
                                        <input
                                            type="number"
                                            placeholder="Ex: 2024"
                                            value={searchAnnee}
                                            onChange={(e) => setSearchAnnee(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                    <button
                                        onClick={searchVehiculesForQuitus}
                                        disabled={loadingVehicules}
                                        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                                    >
                                        <Search size={20} />
                                        {loadingVehicules ? 'Recherche...' : 'Rechercher'}
                                    </button>
                                </div>
                            </div>

                            {/* Résultats de la recherche */}
                            {searchPerformed && (
                                <div className="mb-6">
                                    {vehiculesFiltres.length > 0 ? (
                                        <div>
                                            <h3 className="text-lg font-semibold mb-4">
                                                Véhicules trouvés ({vehiculesFiltres.length})
                                            </h3>
                                            <div className="bg-gray-50 rounded-lg p-4 max-h-60 overflow-y-auto">
                                                <div className="space-y-2">
                                                    {vehiculesFiltres.map((vehicule, index) => (
                                                        <div key={index} className="bg-white p-3 rounded border border-gray-200">
                                                            <div className="grid grid-cols-3 gap-4 text-sm">
                                                                <div>
                                                                    <strong>VIN:</strong> {vehicule.vin_vehicule}
                                                                </div>
                                                                <div>
                                                                    <strong>Immat:</strong> {vehicule.im_vehicule}
                                                                </div>
                                                                <div>
                                                                    <strong>Modèle:</strong> {vehicule.marque_vehicule} {vehicule.modele_vehicule}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-gray-500">
                                            Aucun véhicule trouvé pour ces critères
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Bouton d'impression */}
                            {vehiculesFiltres.length > 0 && (
                                <div className="flex justify-end">
                                    <button
                                        onClick={generateQuitusPDF}
                                        className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
                                    >
                                        <Printer size={20} />
                                        Imprimer
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>


    );
};

export default QuitusDashboard;