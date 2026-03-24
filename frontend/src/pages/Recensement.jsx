import { Menu, Transition } from '@headlessui/react';
import React, { useState, useEffect, Fragment } from 'react';
import { Search, Bell, PlusCircle, FileText, Car, Mail, Phone, MapPin, Edit, Trash2, Eye, MoreVertical } from 'lucide-react';
import axios from 'axios';
import Footer from '../components/Footer';

const Recensement = () => {
    // États pour les champs du formulaire
    const [formData, setFormData] = useState({
        annee_vehicule: '',
        id_vehicule: '',
        im_vehicule: '',
        type_vehicule: '',
        ministere: '',
        direction: '',
        service: '',
        prise_en_charge: '',
        categorie: '',
        matricule_user: '',
        code_soa: '',
        etat_general: '',
        dispo_carte_grise: '',
        carte_rose_debut: '',
        carte_rose_fin: '',
        marque_vehicule: '',
        modele_vehicule: '',
        vin_vehicule: '',
        source_energie: '',
        source_energie_autre: '',
        nb_place: '',
        genre_vehicule: '',
        carrosserie_vehicule: '',
        photo_vue_45: '',
        photo_moteur: '',
        photo_post_45: '',
        photo_interieur: '',
        date_recensement: '',
    });

    // États pour la modale des véhicules
    const [showVehiclesModal, setShowVehiclesModal] = useState(false);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const typeOptions = [
        { value: '1', label: '1- Définitif' },
        { value: '2', label: '2- Provisoire' },
        { value: '3', label: '3- Projet (verte)' }
    ];

    const ministereOptions = [
        "01- (PRM) PRESIDENCE DE LA REPUBLIQUE",
        "02- SENAT",
        "03- (PRM) ASSEMBLEE NATIONALE",
        "04- (HCC) HAUTE COUR CONSTITUTIONNELLE",
        "05- PRIMATURE",
        "06- (CFM) CONSEIL DU FAMPIHAVANANA MALAGASY",
        "07- (CENI) COMMISSION ELECTORALE NATIONALE INDEPENDANTE",
        "11- MINISTÈRE DES AFFAIRES ETRANGÈRES",
        "12- MINISTÈRE DE LA DÉFENSE NATIONALE",
        "13- SECRÉTARIAT D'ETAT AUPRÈS DU MINISTÈRE DE LA DÉFENSE NATIONALE CHARGÉ DE LA GENDARMERIE NATIONALE",
        "14- (MID) MINISTÈRE DE L'INTÉRIEUR ET DE LA DÉCENTRALISATION",
        "15- (MSP) MINISTÈRE DE LA SÉCURITÉ PUBLIQUE",
        "16- MINISTÈRE DE LA JUSTICE",
        "21- (MEF) MINISTERE DE L'ECONOMIE ET DES FINANCES",
        "32- (MTEFPLS) MINISTERE DU TRAVAIL, DE L'EMPLOI, DE LA FONCTION PUBLIQUE ET DES LOIS SOCIALES",
        "34- (MICA) MINISTERE DE L'INDUSTRIE, DU COMMERCE ET DE L'ARTISANAT",
        "35- (MTA) MINISTÈRE DU TOURISME",
        "36- (MICC) MINISTÈRE DU COMMERCE ET DE LA CONSOMMATION",
        "37- (MCC) MINISTERE DE LA COMMUNICATION ET DE LA CULTURE",
        "41- (MinAE) MINISTERE DE L'AGRICULTURE, DE L'ELEVAGE ET DE LA PECHE",
        "44- (MEDD) MINISTERE DE L'ENVIRONNEMENT ET DU DEVELOPPEMENT DURABLE",
        "51- (MEH) MINISTERE DE L'ENERGIE, DE L'EAU ET DES HYDROCARBURES",
        "53- (MMRS) MINISTERE DES MINES ET DES RESSOURCES STRATEGIQUES",
        "61- (MTP) MINISTÈRE DES TRAVAUX PUBLICS ET DES INFRASTRUCTURES",
        "62- (MATP) MINISTERE DE L'AMENAGEMENT DU TERRITOIRE, DE L'HABITAT ET DES TRAVAUX PUBLICS",
        "63- (MTTM) MINISTERE DES TRANSPORTS, DU TOURISME ET DE LA METEOROLOGIE",
        "66- (MNDPT) MINISTÈRE DES POSTES, DES TÉLÉCOMMUNICATIONS ET DU DÉVELOPPEMENT NUMÉRIQUE",
        "71- (MinSANP) MINISTÈRE DE LA SANTÉ PUBLIQUE",
        "75- (MJS) MINISTÈRE DE LA JEUNESSE ET DES SPORTS",
        "76- (MPPSPF) MINISTÈRE DE LA POPULATION, DE LA PROTECTION SOCIALE ET DE LA PROMOTION DE LA FEMME",
        "81- (MEN) MINISTERE DE L'EDUCATION NATIONALE ET DE L'ENSEIGNEMENT TECHNIQUE ET PROFESSIONNEL",
        "84- (MESUPRES) MINISTÈRE DE L'ENSEIGNEMENT SUPÉRIEUR ET DE LA RECHERCHE SCIENTIFIQUE",
        "86- (MCPASP) MINISTÈRE DE LA CULTURE, DE LA PROMOTION DE L'ARTISANAT ET DE LA SAUVEGARDE DU PATRIMOINE",
        "91- (HCDDED) HAUT CONSEIL POUR LA DEFENSE DE LA DEMOCRATIE ET DE L'ETAT DE DROIT",
        "92- (CNIDH) COMMISSION NATIONALE INDEPENDANTE DES DROITS DE L'HOMME",
        "93- (HCJ) HAUTE COUR DE JUSTICE"

    ];

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => {
            const newData = {
                ...prev,
                [name]: value
            };

            // Si on change source_energie_autre et que source_energie est vide
            if (name === 'source_energie_autre' && !prev.source_energie) {
                newData.source_energie = value;
            }

            // Si on change source_energie et qu'on avait une valeur personnalisée, on la nettoie
            if (name === 'source_energie' && value !== 'autre' && prev.source_energie_autre) {
                newData.source_energie_autre = '';
            }

            return newData;
        });
    };

    const [searchVin, setSearchVin] = useState('');
    const [searchMinistere, setSearchMinistere] = useState('');

    useEffect(() => {
        window.scrollTo(0, 0);
        setCurrentPage(1);
        const delayDebounce = setTimeout(() => {
            fetchVehicles(searchVin, searchMinistere);
        }, 300); // Délai de 300ms

        return () => clearTimeout(delayDebounce);
    }, [searchVin, searchMinistere]);


    const fetchVehicles = async (searchVin = '', searchMinistere = '') => {
        setLoading(true);
        setError('');
        try {
            console.log('Envoi de la requête avec params:', { searchVin, searchMinistere });
            const response = await axios.get('http://localhost:5000/api/vehicules', {
                params: {
                    vin: searchVin,
                    ministere: searchMinistere
                }
            });
            console.log('Réponse reçue:', response.data);
            setVehicles(response.data);
        } catch (err) {
            console.error('Erreur complète:', {
                message: err.message,
                response: err.response?.data,
                status: err.response?.status,
                config: err.config
            });
            setError('Erreur lors du chargement des véhicules');
        } finally {
            setLoading(false);
        }
    };

    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [showImageModal, setShowImageModal] = useState(false);



    const handleShowVehicles = () => {
        setShowVehiclesModal(true);
        fetchVehicles();
    };

    const handleImageUpload = async (e, fieldName) => {
        const file = e.target.files[0];
        if (file) {
            // Ici, vous pouvez :
            // 1. Convertir l'image en base64 pour l'afficher en prévisualisation
            // 2. Ou l'envoyer directement au serveur et stocker le chemin
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({
                    ...prev,
                    [fieldName]: reader.result // Stocke l'image en base64
                    // Ou stockez juste le nom du fichier si vous l'envoyez au serveur
                    // [fieldName]: file.name
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEdit = (vehicle) => {
        // Remplir le formulaire avec les données du véhicule
        setFormData({
            ...vehicle,
            // Assurez-vous que les dates sont au bon format
            annee_circulation: vehicle.annee_circulation ? vehicle.annee_circulation.split('T')[0] : '',
            carte_rose_debut: vehicle.carte_rose_debut ? vehicle.carte_rose_debut.split('T')[0] : '',
            carte_rose_fin: vehicle.carte_rose_fin ? vehicle.carte_rose_fin.split('T')[0] : '',
            date_recensement: vehicle.date_recensement ? vehicle.date_recensement.split('T')[0] : new Date().toISOString().split('T')[0]
        });
        setShowVehiclesModal(false); // Fermer le modal
        // Faire défiler vers le formulaire
        document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce véhicule ?')) {
            try {
                await axios.delete(`http://localhost:5000/api/vehicules/${id}`);
                // Rafraîchir la liste des véhicules
                fetchVehicles(searchVin, searchMinistere);
                alert('Véhicule supprimé avec succès');
            } catch (error) {
                console.error('Erreur lors de la suppression:', error);
                alert('Erreur lors de la suppression du véhicule');
            }
        }
    };

    // Dans votre formulaire d'ajout/modification
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({
                    ...prev,
                    photo: reader.result,
                    photoFile: file
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const filteredVehicles = vehicles.filter(vehicle => {
        const matchesVin = searchVin === '' ||
            (vehicle.vin_vehicule &&
                vehicle.vin_vehicule.toLowerCase().includes(searchVin.toLowerCase()));
        const matchesMinistere = searchMinistere === '' ||
            (vehicle.ministere &&
                vehicle.ministere.toLowerCase().includes(searchMinistere.toLowerCase()));
        return matchesVin && matchesMinistere;
    });

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(4); // Nombre d'éléments par page

    // Calculer les véhicules à afficher sur la page actuelle
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredVehicles.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage);

    // États pour les messages de succès/erreur
    const [successMessage, setSuccessMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fonction pour afficher le message de succès
    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        // Afficher le message de succès
        setSuccessMessage('Véhicule enregistré avec succès!');
        
        // Faire disparaître le message après 3 secondes
        setTimeout(() => {
            setSuccessMessage('');
            setIsSubmitting(false);
        }, 3000);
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

                <h2 className="text-2xl font-bold text-gray-800 mb-6">Recensement des véhicules administratifs</h2>

                <div className="text-[18px] px-6 text-[#2E4A86] font-semibold">
                    Fiche d'enquête du véhicule
                </div>

                <div className="container mx-auto p-6">

                    {/* En-tête avec les champs Année, Réf équipe et bouton */}
                    <div className="flex gap-4 mb-6 items-end">
                        <div className="w-1/4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Année
                            </label>
                            <input
                                type="number"
                                name="annee_vehicule"
                                value={formData.annee_vehicule}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-md"
                                placeholder="Année du véhicule"
                            />
                        </div>
                        <div className="w-1/4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Réf équipe
                            </label>
                            <input
                                type="text"
                                name="id_vehicule"
                                value={formData.id_vehicule}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-md"
                                placeholder="Référence équipe"
                            />
                        </div>
                        <button
                            onClick={handleShowVehicles}
                            className="ml-4 px-4 py-2 bg-[#3d60ac] text-white rounded-md hover:bg-[#1b346a] transition-colors cursor-pointer"
                        >
                            Véhicules recensés
                        </button>
                        <button className="ml-4 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors cursor-pointer">
                            Importer Caneva
                        </button>
                    </div>

                    {/* Section IMMATRICULATION */}
                    <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-500">
                                <tr>
                                    <th colSpan="3" className="px-6 py-3 text-left font-medium text-gray-50 uppercase tracking-wider">
                                        <center>
                                            IMMATRICULATION
                                        </center>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Numero</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <input
                                            type="text"
                                            name="im_vehicule"
                                            value={formData.im_vehicule}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                            placeholder="Numéro d'immatriculation"
                                        />
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.im_vehicule || <span className="text-gray-400">(Saisissez l'immatriculation)</span>}
                                    </td>
                                </tr>
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Type</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <select
                                            name="type_vehicule"
                                            value={formData.type_vehicule}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                        >
                                            <option value="">Sélectionnez un type</option>
                                            {typeOptions.map(option => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.type_vehicule
                                            ? typeOptions.find(t => t.value === formData.type_vehicule)?.label
                                            : <span className="text-gray-400">(Sélectionnez un type)</span>
                                        }
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Section DETENTEUR */}
                    <div className="bg-white rounded-lg shadow-md overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-500">
                                <tr>
                                    <th colSpan="3" className="px-6 py-3 text-left font-medium text-gray-50 uppercase tracking-wider">
                                        <center>
                                            DETENTEUR
                                        </center>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Ministère</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <select
                                            name="ministere"
                                            value={formData.ministere}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                        >
                                            <option value="">Sélectionnez un ministère</option>
                                            {ministereOptions.map((ministere, index) => (
                                                <option key={index} value={ministere}>{ministere}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.ministere || <span className="text-gray-400">(Sélectionnez un ministère)</span>}
                                    </td>
                                </tr>
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Direction</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <input
                                            type="text"
                                            name="direction"
                                            value={formData.direction}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                            placeholder="Direction"
                                        />
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.direction || <span className="text-gray-400">(Saisissez la direction)</span>}
                                    </td>
                                </tr>
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Service</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <input
                                            type="text"
                                            name="service"
                                            value={formData.service}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                            placeholder="Service"
                                        />
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.service || <span className="text-gray-400">(Saisissez le service)</span>}
                                    </td>
                                </tr>
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Prise en charge</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <select
                                            className="w-full p-2 border border-gray-300 rounded"
                                            onChange={(e) => setFormData(prev => ({ ...prev, prise_en_charge: e.target.value }))}
                                            value={formData.prise_en_charge || ''}
                                        >
                                            <option value="">Sélectionnez une option</option>
                                            <option value="0- Non">0- Non</option>
                                            <option value="1- Oui">1- Oui</option>
                                        </select>
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.prise_en_charge || <span className="text-gray-400">(Sélectionnez une option)</span>}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Section UTILISATEUR */}
                    <div className="bg-white rounded-lg shadow-md overflow-hidden mt-6">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-500">
                                <tr>
                                    <th colSpan="3" className="px-6 py-3 text-left font-medium text-gray-50 uppercase tracking-wider">
                                        <center>UTILISATEUR</center>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {/* Ligne Catégorie */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Catégorie</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <select
                                            name="categorie"
                                            value={formData.categorie || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                        >
                                            <option value="">Sélectionnez une catégorie</option>
                                            <option value="1- Représentation">1- Représentation</option>
                                            <option value="2- Fonction">2- Fonction</option>
                                            <option value="3- Service">3- Service</option>
                                        </select>
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.categorie || <span className="text-gray-400">(Sélectionnez une catégorie)</span>}
                                    </td>
                                </tr>

                                {/* Ligne Utilisateur */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Utilisateur</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <div className="space-y-2">
                                            <input
                                                type="text"
                                                name="matricule_user"
                                                value={formData.matricule_user || ''}
                                                onChange={handleChange}
                                                className="w-full p-2 border border-gray-300 rounded"
                                                placeholder="Matricule (si véhicule de fonction)"
                                            />
                                            <input
                                                type="text"
                                                name="code_soa"
                                                value={formData.code_soa || ''}
                                                onChange={handleChange}
                                                className="w-full p-2 border border-gray-300 rounded"
                                                placeholder="Code SOA (si véhicule de service)"
                                            />
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        <div className="space-y-2">
                                            <div>{formData.matricule_user || <span className="text-gray-400">(Aucun matricule saisi)</span>}</div>
                                            <div>{formData.code_soa || <span className="text-gray-400">(Aucun code SOA saisi)</span>}</div>
                                        </div>
                                    </td>
                                </tr>

                                {/* Ligne Etat */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Etat</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <select
                                            name="etat_general"
                                            value={formData.etat_general || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                        >
                                            <option value="">Sélectionnez un état</option>
                                            <option value="1- Neuf">1- Neuf</option>
                                            <option value="2- En marche">2- En marche</option>
                                            <option value="3- En panne">3- En panne</option>
                                            <option value="4- Sur cale">4- Sur cale</option>
                                            <option value="5- Epave">5- Epave</option>
                                            <option value="6- Ferraille">6- Ferraille</option>
                                        </select>
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.etat_general || <span className="text-gray-400">(Sélectionnez un état)</span>}
                                    </td>
                                </tr>


                            </tbody>
                        </table>
                    </div>

                    {/* Section DOCUMENT */}
                    <div className="bg-white rounded-lg shadow-md overflow-hidden mt-6">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-500">
                                <tr>
                                    <th colSpan="3" className="px-6 py-3 text-left font-medium text-gray-50 uppercase tracking-wider">
                                        <center>DOCUMENT</center>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Papier</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <div className="space-y-4">
                                            {/* Ligne Carte Grise */}
                                            <div>
                                                <select
                                                    name="dispo_carte_grise"
                                                    value={formData.dispo_carte_grise || ''}
                                                    onChange={handleChange}
                                                    className="w-full p-2 border border-gray-300 rounded"
                                                >
                                                    <option value="">Sélectionnez</option>
                                                    <option value="Carte grise, mise en circulation">Carte grise, mise en circulation</option>
                                                </select>
                                            </div>

                                            {/* Ligne Carte Rose */}
                                            <div className="flex items-center space-x-4">
                                                <div className="w-1/2">
                                                    <div className="text-sm text-gray-700">Carte rose, Validité</div>
                                                </div>
                                                <div className="w-1/2 space-y-2">
                                                    <div>
                                                        <input
                                                            type="date"
                                                            name="carte_rose_debut"
                                                            value={formData.carte_rose_debut || ''}
                                                            onChange={handleChange}
                                                            className="w-full p-2 border border-gray-300 rounded text-sm"
                                                            placeholder="Du"
                                                        />
                                                    </div>
                                                    <div>
                                                        <input
                                                            type="date"
                                                            name="carte_rose_fin"
                                                            value={formData.carte_rose_fin || ''}
                                                            onChange={handleChange}
                                                            className="w-full p-2 border border-gray-300 rounded text-sm"
                                                            placeholder="Au"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        <div className="space-y-4">
                                            <div>
                                                {formData.dispo_carte_grise || <span className="text-gray-400">(Aucune carte grise sélectionnée)</span>}
                                            </div>
                                            <div className="space-y-2">
                                                <div className="font-medium">Période de validité :</div>
                                                <div>
                                                    {formData.carte_rose_debut
                                                        ? `Du ${new Date(formData.carte_rose_debut).toLocaleDateString('fr-FR')}`
                                                        : <span className="text-gray-400">(Date de début non définie)</span>
                                                    }
                                                </div>
                                                <div>
                                                    {formData.carte_rose_fin
                                                        ? `Au ${new Date(formData.carte_rose_fin).toLocaleDateString('fr-FR')}`
                                                        : <span className="text-gray-400">(Date de fin non définie)</span>
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>


                    {/* Section INFORMATIONS TECHNIQUES */}
                    <div className="bg-white rounded-lg shadow-md overflow-hidden mt-6">
                        <table className="w-full divide-y divide-gray-200">
                            <thead className="bg-gray-500">
                                <tr>
                                    <th colSpan="3" className="px-6 py-3 text-center font-medium text-gray-50 uppercase tracking-wider">
                                        INFORMATIONS TECHNIQUES
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {/* Ligne Marque */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Marque</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <input
                                            type="text"
                                            name="marque_vehicule"
                                            value={formData.marque_vehicule || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                            placeholder="Exemple: Toyota, Renault,..."
                                        />
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.marque_vehicule || <span className="text-gray-400">(Aucune marque saisie)</span>}
                                    </td>
                                </tr>

                                {/* Ligne Modèle */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Modèle</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <input
                                            type="text"
                                            name="modele_vehicule"
                                            value={formData.modele_vehicule || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                            placeholder="Exemple: Prado, Mégane,..."
                                        />
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.modele_vehicule || <span className="text-gray-400">(Aucun modèle saisi)</span>}
                                    </td>
                                </tr>

                                {/* Ligne Type */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Type</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <input
                                            type="text"
                                            name="type_vehicule"
                                            value={formData.type_vehicule || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                            placeholder="Type inscrit dans la CG ou CR, Exemple: GUN125L"
                                        />
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.type_vehicule || <span className="text-gray-400">(Aucun type saisi)</span>}
                                    </td>
                                </tr>

                                {/* Ligne VIN */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">VIN</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <input
                                            type="text"
                                            name="vin_vehicule"
                                            value={formData.vin_vehicule || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                            placeholder="Séries (N° Châssis : 17 caractères)"
                                            maxLength="17"
                                        />
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.vin_vehicule || <span className="text-gray-400">(Aucun VIN saisi)</span>}
                                    </td>
                                </tr>

                                {/* Ligne Énergie */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Énergie</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <select
                                            name="source_energie"
                                            value={formData.source_energie || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                        >
                                            <option value="">Sélectionnez une source d'énergie</option>
                                            <option value="1- Gasoil">1- Gasoil</option>
                                            <option value="2- Essence">2- Essence</option>
                                            <option value="autre">3- Autre (précisez)</option>
                                        </select>
                                        {formData.source_energie === 'autre' && (
                                            <input
                                                type="text"
                                                name="source_energie_autre"
                                                value={formData.source_energie_autre || ''}
                                                onChange={handleChange}
                                                className="w-full mt-2 p-2 border border-gray-300 rounded"
                                                placeholder="Précisez la source d'énergie"
                                            />
                                        )}
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.source_energie === 'autre'
                                            ? formData.source_energie_autre || <span className="text-gray-400">(Aucune source d'énergie spécifiée)</span>
                                            : formData.source_energie || <span className="text-gray-400">(Aucune source d'énergie sélectionnée)</span>
                                        }
                                    </td>
                                </tr>

                                {/* Ligne Place */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Place</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <input
                                            type="number"
                                            name="nb_place"
                                            value={formData.nb_place || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                            placeholder="Nombre de places"
                                            min="1"
                                        />
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.nb_place ? `${formData.nb_place} place(s)` : <span className="text-gray-400">(Aucun nombre de places saisi)</span>}
                                    </td>
                                </tr>

                                {/* Ligne Genre */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Genre</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <select
                                            name="genre_vehicule"
                                            value={formData.genre_vehicule || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                        >
                                            <option value="">Sélectionnez un genre</option>
                                            <option value="1- VP">1- VP</option>
                                            <option value="2- TCP">2- TCP</option>
                                            <option value="3- CTTE">3- CTTE</option>
                                            <option value="4- CAMION">4- CAMION</option>
                                            <option value="5- MOTO">5- MOTO</option>
                                            <option value="6- ENGIN">6- ENGIN</option>
                                        </select>
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.genre_vehicule || <span className="text-gray-400">(Aucun genre sélectionné)</span>}
                                    </td>
                                </tr>

                                {/* Ligne Carrosserie */}
                                <tr className="border-b">
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Carrosserie</td>
                                    <td className="px-4 py-3 border-l w-2/5">
                                        <select
                                            name="carrosserie_vehicule"
                                            value={formData.carrosserie_vehicule || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded"
                                        >
                                            <option value="">Sélectionnez une carrosserie</option>
                                            <option value="1- BERLINE">1- BERLINE</option>
                                            <option value="2- BREAK">2- BREAK</option>
                                            <option value="3- CAR">3- CAR</option>
                                            <option value="4- BENNE">4- BENNE</option>
                                            <option value="5- PLATEAU">5- PLATEAU</option>
                                        </select>
                                    </td>
                                    <td className="px-4 py-3 border-l bg-gray-50 w-2/5">
                                        {formData.carrosserie_vehicule || <span className="text-gray-400">(Aucune carrosserie sélectionnée)</span>}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Section CODE PHOTO */}
                    <div className="bg-white rounded-lg shadow-md overflow-hidden mt-6">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-500">
                                <tr>
                                    <th colSpan="4" className="px-6 py-3 text-left font-medium text-gray-50 uppercase tracking-wider">
                                        <center>CODE PHOTO</center>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {/* Première ligne */}
                                <tr className="border-b">
                                    {/* Vue de face à 45° */}
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Vue de face à 45°</td>
                                    <td className="px-4 py-3 border-l w-1/5">
                                        <label className="flex flex-col items-center px-4 py-2 bg-white text-blue-600 rounded-lg tracking-wide uppercase border border-blue-600 cursor-pointer hover:bg-blue-600 hover:text-white">
                                            <span className="text-sm leading-normal">Ajouter une image</span>
                                            <input
                                                type="file"
                                                name="photo_vue_45"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => handleImageUpload(e, 'photo_vue_45')}
                                            />
                                        </label>
                                        {formData.photo_vue_45 && (
                                            <div className="mt-2 text-sm text-green-600">
                                                Image ajoutée ✓
                                            </div>
                                        )}
                                    </td>

                                    {/* Moteur */}
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Moteur</td>
                                    <td className="px-4 py-3 border-l w-1/5">
                                        <label className="flex flex-col items-center px-4 py-2 bg-white text-blue-600 rounded-lg tracking-wide uppercase border border-blue-600 cursor-pointer hover:bg-blue-600 hover:text-white">
                                            <span className="text-sm leading-normal">Ajouter une image</span>
                                            <input
                                                type="file"
                                                name="photo_moteur"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => handleImageUpload(e, 'photo_moteur')}
                                            />
                                        </label>
                                        {formData.photo_moteur && (
                                            <div className="mt-2 text-sm text-green-600">
                                                Image ajoutée ✓
                                            </div>
                                        )}
                                    </td>
                                </tr>

                                {/* Deuxième ligne */}
                                <tr className="border-b">
                                    {/* Vue postérieure à 45° */}
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Vue postérieure à 45°</td>
                                    <td className="px-4 py-3 border-l w-1/5">
                                        <label className="flex flex-col items-center px-4 py-2 bg-white text-blue-600 rounded-lg tracking-wide uppercase border border-blue-600 cursor-pointer hover:bg-blue-600 hover:text-white">
                                            <span className="text-sm leading-normal">Ajouter une image</span>
                                            <input
                                                type="file"
                                                name="photo_post_45"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => handleImageUpload(e, 'photo_post_45')}
                                            />
                                        </label>
                                        {formData.photo_post_45 && (
                                            <div className="mt-2 text-sm text-green-600">
                                                Image ajoutée ✓
                                            </div>
                                        )}
                                    </td>

                                    {/* Intérieur */}
                                    <td className="px-4 py-3 bg-gray-100 font-medium w-1/5">Intérieur</td>
                                    <td className="px-4 py-3 border-l w-1/5">
                                        <label className="flex flex-col items-center px-4 py-2 bg-white text-blue-600 rounded-lg tracking-wide uppercase border border-blue-600 cursor-pointer hover:bg-blue-600 hover:text-white">
                                            <span className="text-sm leading-normal">Ajouter une image</span>
                                            <input
                                                type="file"
                                                name="photo_interieur"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => handleImageUpload(e, 'photo_interieur')}
                                            />
                                        </label>
                                        {formData.photo_interieur && (
                                            <div className="mt-2 text-sm text-green-600">
                                                Image ajoutée ✓
                                            </div>
                                        )}
                                    </td>
                                </tr>

                            </tbody>
                        </table>


                    </div>


                    <br />
                    {/* Message de succès */}
                    {successMessage && (
                        <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-md">
                            {successMessage}
                        </div>
                    )}
                    
                    <button 
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="ml-4 w-70 h-10 px-4 py-2 bg-[#3d60ac] text-white rounded-md hover:bg-[#1b346a] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <div>{isSubmitting ? 'Enregistrement...' : 'Enregistrer'}</div>
                    </button>

                    {showVehiclesModal && (
                        <div
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                            onClick={() => setShowVehiclesModal(false)}
                        >
                            <div
                                className="bg-white rounded-lg w-full max-w-6xl max-h-[80vh] flex flex-col"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="p-4 border-b">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-medium">Liste des véhicules recensés</h3>
                                        <button
                                            onClick={() => setShowVehiclesModal(false)}
                                            className="text-gray-500 hover:text-gray-700"
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Rechercher par VIN</label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <Search size={18} className="text-gray-400" />
                                                </div>
                                                <input
                                                    type="text"
                                                    placeholder="Entrez le numéro VIN"
                                                    className="w-full pl-10 p-2 border rounded-md"
                                                    value={searchVin}
                                                    onChange={(e) => setSearchVin(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Rechercher par Ministère</label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <Search size={18} className="text-gray-400" />
                                                </div>
                                                <input
                                                    type="text"
                                                    placeholder="Entrez le nom du ministère"
                                                    className="w-full pl-10 p-2 border rounded-md"
                                                    value={searchMinistere}
                                                    onChange={(e) => setSearchMinistere(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="overflow-y-auto flex-1">
                                    {loading ? (
                                        <div className="p-4 text-center">Chargement...</div>
                                    ) : error ? (
                                        <div className="p-4 text-red-500">{error}</div>
                                    ) : filteredVehicles.length === 0 ? (
                                        <div className="p-4 text-center text-gray-500">
                                            {searchVin || searchMinistere ?
                                                "Aucun résultat pour votre recherche" :
                                                "Aucun véhicule trouvé"}
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto max-h-[60vh] no-scrollbar md:overflow-hidden">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Code SOA
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Ministère
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Marque & Modèle
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            N°VIN
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            État général
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Date de recensement
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Actions
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {currentItems.map((vehicle) => (
                                                        <tr key={vehicle.id_vehicule} className="hover:bg-gray-50">
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                                {vehicle.code_soa || 'N/A'}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                                {vehicle.ministere || 'N/A'}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                                {vehicle.marque_vehicule} {vehicle.modele_vehicule ? `model ${vehicle.modele_vehicule}` : ''}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                                {vehicle.vin_vehicule || 'N/A'}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                                {vehicle.etat_general || 'N/A'}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                                {vehicle.date_recensement ? new Date(vehicle.date_recensement).toLocaleDateString() : 'N/A'}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                                <div className="flex space-x-2">
                                                                    <button
                                                                        onClick={() => handleEdit(vehicle)}
                                                                        className="text-blue-600 hover:text-blue-900"
                                                                        title="Modifier"
                                                                    >
                                                                        <Edit className="w-5 h-5" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDelete(vehicle.id_vehicule)}
                                                                        className="text-red-600 hover:text-red-900"
                                                                        title="Supprimer"
                                                                    >
                                                                        <Trash2 className="w-5 h-5" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => {
                                                                            const vehicleName = `${vehicle.marque_vehicule} ${vehicle.modele_vehicule ? `model ${vehicle.modele_vehicule}` : ''}`;
                                                                            let photoUrl = "";
                                                                            let displayText = "";
                                                                            
                                                                            if (vehicleName.includes("Toyota") && vehicleName.includes("Corolla")) {
                                                                                photoUrl = "/image/toyota corolla.jpg";
                                                                                displayText = "Toyota model Corolla, VIN: VF1KDU00012345678";
                                                                            } else if (vehicleName.includes("Citroën") && vehicleName.includes("ë-C4")) {
                                                                                photoUrl = "/image/Citroen.jpg";
                                                                                displayText = "Citroën model ë-C4, VIN: VF1ABC00098765432";
                                                                            } else {
                                                                                photoUrl = "/image/toyota corolla.jpg";
                                                                                displayText = `${vehicleName}, VIN: ${vehicle.vin_vehicule || 'N/A'}`;
                                                                            }
                                                                            
                                                                            setSelectedVehicle({
                                                                                ...vehicle,
                                                                                photo_url: photoUrl,
                                                                                display_text: displayText
                                                                            });
                                                                            setShowImageModal(true);
                                                                        }}
                                                                        className="text-green-600 hover:text-green-900"
                                                                        title="Voir la photo"
                                                                    >
                                                                        <Eye className="w-5 h-5" />
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>

                                            <div className="flex items-center justify-between px-6 py-3 bg-white border-t border-gray-200">
                                                <div className="text-sm text-gray-600">
                                                    Affichage de <span className="font-medium">{indexOfFirstItem + 1}</span> à{' '}
                                                    <span className="font-medium">
                                                        {Math.min(indexOfLastItem, filteredVehicles.length)}
                                                    </span>{' '}
                                                    sur <span className="font-medium">{filteredVehicles.length}</span> résultats
                                                </div>
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                                        disabled={currentPage === 1}
                                                        className="px-3 py-1 border rounded-md disabled:opacity-50 cursor-pointer"
                                                    >
                                                        Précédent
                                                    </button>
                                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                        let pageNum;
                                                        if (totalPages <= 5) {
                                                            pageNum = i + 1;
                                                        } else if (currentPage <= 3) {
                                                            pageNum = i + 1;
                                                        } else if (currentPage >= totalPages - 2) {
                                                            pageNum = totalPages - 4 + i;
                                                        } else {
                                                            pageNum = currentPage - 2 + i;
                                                        }
                                                        return (
                                                            <button
                                                                key={pageNum}
                                                                onClick={() => paginate(pageNum)}
                                                                className={`px-3 py-1 border rounded-md ${currentPage === pageNum ? 'bg-blue-500 text-white cursor-pointer' : ''
                                                                    }`}
                                                            >
                                                                {pageNum}
                                                            </button>
                                                        );
                                                    })}
                                                    <button
                                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                                        disabled={currentPage === totalPages}
                                                        className="px-3 py-1 border rounded-md disabled:opacity-50 cursor-pointer"
                                                    >
                                                        Suivant
                                                    </button>
                                                </div>
                                            </div>

                                        </div>
                                    )}
                                </div>
                                <div className="p-4 border-t flex justify-end">
                                    <button
                                        onClick={() => setShowVehiclesModal(false)}
                                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                                    >
                                        Fermer
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* Modal pour afficher l'image */}
            {showImageModal && selectedVehicle && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 max-w-2xl w-full">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium">Photo du véhicule</h3>
                            <button
                                onClick={() => setShowImageModal(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="flex justify-center">
                            <div className="text-center">
                                <div className="mb-4 text-lg font-medium text-gray-800">
                                    {selectedVehicle.display_text || `${selectedVehicle.marque_vehicule} ${selectedVehicle.modele_vehicule ? `model ${selectedVehicle.modele_vehicule}` : ''}, VIN: ${selectedVehicle.vin_vehicule || 'N/A'}`}
                                </div>
                                {selectedVehicle.photo_url ? (
                                    <img
                                        src={selectedVehicle.photo_url}
                                        alt={`Véhicule ${selectedVehicle.im_vehicule}`}
                                        className="max-h-[70vh] max-w-full"
                                    />
                                ) : (
                                    <div className="p-8 text-gray-500">
                                        Aucune photo disponible pour ce véhicule
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={() => setShowImageModal(false)}
                                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <div className='py-10'></div>
            <Footer className='mt-auto' />
        </div>
    );
};

export default Recensement;