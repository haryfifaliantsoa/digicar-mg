import React, { useState, useEffect } from 'react';
import { ArrowLeft, Edit, FileText, Calendar, Car, AlertCircle, Download, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import html2pdf from 'html2pdf.js';
import jsPDF from 'jspdf';

const ConstatationView = () => {
    const navigate = useNavigate();
    const { vin } = useParams();
    const [vehiculeInfo, setVehiculeInfo] = useState(null);
    const [constatations, setConstatations] = useState([]);
    const [loading, setLoading] = useState(true);

    // États pour le modal PV
    const [showPVModal, setShowPVModal] = useState(false);
    const [formData, setFormData] = useState({
        anneeTexte: '',
        dateTexte: '',
        heureTexte: '',
        dateLettre: '',
        instructionNumero: '',
        instructionDate: '',
        numSerie: '',
        numMoteur: ''
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Récupérer les infos du véhicule
                const vehiculeResponse = await axios.get(`/api/vehicules/vin/${vin}`);
                setVehiculeInfo(vehiculeResponse.data);

                // Récupérer les constatations du véhicule
                const constatationsResponse = await axios.get(`/api/vehicules/constatations/${vin}`);
                setConstatations(constatationsResponse.data);
            } catch (error) {
                console.error('Erreur lors de la récupération des données:', error);
                alert('Erreur lors du chargement des données');
            } finally {
                setLoading(false);
            }
        };

        if (vin) {
            fetchData();
        }
    }, [vin]);

    const handleEdit = () => {
        navigate(`/constatation-edit/${vin}`);
    };

    // Gestion du modal
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const openPVModal = () => {
        setShowPVModal(true);
    };

    const closePVModal = () => {
        setShowPVModal(false);
    };

    const generatePDFWithModal = async () => {
        const doc = new jsPDF();

        // En-tête principal
        doc.setFontSize(18);
        doc.setFont(undefined, 'bold');
        doc.text('PROCES VERBAL DE CONSTATATION TECHNIQUE', 105, 15, { align: 'center' });

        doc.setFontSize(12);
        doc.setFont(undefined, 'normal');
        doc.text('MINISTERE DE L\'ECONOMIE ET DES FINANCES', 105, 22, { align: 'center' });
        doc.text('SECRETARIAT GENERAL', 105, 27, { align: 'center' });
        doc.text('DIRECTION GENERALE DE L\'ADMINISTRATION ET DU MATERIEL', 105, 32, { align: 'center' });
        doc.text('DIVISION DU MATERIEL', 105, 37, { align: 'center' });

        // Ligne de séparation
        doc.setLineWidth(0.5);
        doc.line(20, 42, 190, 42);

        // Texte personnalisé du formulaire
        doc.setFontSize(10);
        const customText = `L'an ${formData.anneeTexte} et le ${formData.dateTexte} à ${formData.heureTexte}, suite à votre lettre en date du ${formData.dateLettre}, concernant l'entretien et réparation de ladite voiture et suivant l'instruction N°${formData.instructionNumero}/${vehiculeInfo?.direction || ''}/${vehiculeInfo?.service || ''}/DPE/SCGA du ${formData.instructionDate}, le Chef de bureau de Contrôle et de Suivi des Véhicules Administratifs a procédé à la constatation technique du véhicule administratif ci-après, selon la Fiche de Diagnostic Technique N°:`;
        
        const lines = doc.splitTextToSize(customText, 170);
        doc.text(lines, 20, 50);

        // Informations véhicule avec bordures
        let y = 65 + (lines.length * 5);
        doc.setFont(undefined, 'bold');
        doc.setFontSize(11);

        // Tableau infos véhicule
        const vehicleInfo = [
            ['Marque:', vehiculeInfo?.marque_vehicule || '', 'Type:', vehiculeInfo?.type_vehicule || ''],
            ['Numéro de série (VIN):', vin, 'Genre:', vehiculeInfo?.genre_vehicule || ''],
            ['Numéro d\'immatriculation:', vehiculeInfo?.im_vehicule || '', 'Numéro moteur:', formData.numMoteur || 'N/A'],
            ['Source d\'énergie:', vehiculeInfo?.source_energie || '', 'Année de mise en circulation:', vehiculeInfo?.annee_circulation || '']
        ];

        // Dessiner le tableau des infos véhicule
        const cellWidth = 85;
        const cellHeight = 7;

        vehicleInfo.forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                const x = 20 + (colIndex * cellWidth);
                const yPos = y + (rowIndex * cellHeight);

                // Bordure
                doc.rect(x, yPos, cellWidth, cellHeight);

                // Texte
                if (colIndex % 2 === 0) {
                    doc.setFont(undefined, 'bold');
                    doc.text(cell, x + 2, yPos + 5);
                } else {
                    doc.setFont(undefined, 'normal');
                    doc.text(cell, x + 2, yPos + 5);
                }
            });
        });

        y += (vehicleInfo.length * cellHeight) + 10;

        // Titre tableau défaillances
        doc.setFont(undefined, 'bold');
        doc.setFontSize(12);
        doc.text('TABLEAU RECAPITULATIF DES DEFAILLANCES CONSTATEES', 105, y, { align: 'center' });

        y += 8;

        // En-têtes tableau défaillances avec fond gris
        doc.setFontSize(9);
        const headers = ['SYSTEME', 'DEFAILLANCE', 'PIECES', 'UNITÉ', 'QTÉ', 'OBSERVATION', 'PRIORITE'];
        const colWidths = [25, 35, 25, 15, 15, 45, 15];
        const headerHeight = 8;

        // Fond gris pour les en-têtes
        doc.setFillColor(230, 230, 230);
        doc.rect(20, y - 6, 170, headerHeight, 'F');

        // Texte des en-têtes
        headers.forEach((header, i) => {
            const xPos = 20 + colWidths.slice(0, i).reduce((a, b) => a + b, 0);
            doc.setFont(undefined, 'bold');
            doc.text(header, xPos + 2, y);
        });

        // Bordures du tableau
        doc.setLineWidth(0.3);
        doc.rect(20, y - 6, 170, headerHeight);

        y += 2;

        // Données du tableau avec gestion des cellules fusionnées
        let currentSystem = '';
        let currentDefaillance = '';

        constatations.forEach((constatation, index) => {
            if (y > 250) {
                doc.addPage();
                y = 20;
            }

            const rowHeight = 8;
            let xPos = 20;

            // Déterminer si on doit afficher le système et la défaillance
            const showSystem = constatation.systeme !== currentSystem;
            const showDefaillance = constatation.defaillance !== currentDefaillance;

            if (showSystem) currentSystem = constatation.systeme || '';
            if (showDefaillance) currentDefaillance = constatation.defaillance || '';

            // Dessiner les cellules
            const cells = [
                { text: showSystem ? (constatation.systeme || '') : '', width: colWidths[0] },
                { text: showDefaillance ? (constatation.defaillance || '') : '', width: colWidths[1] },
                { text: constatation.pieces || '', width: colWidths[2] },
                { text: constatation.unite || '', width: colWidths[3], center: true },
                { text: constatation.quantite?.toString() || '', width: colWidths[4], center: true },
                { text: constatation.observation || '', width: colWidths[5] },
                { text: constatation.priorite || '', width: colWidths[6], center: true }
            ];

            cells.forEach((cell, i) => {
                // Bordure de la cellule
                doc.rect(xPos, y, cell.width, rowHeight);

                // Texte
                doc.setFont(undefined, 'normal');
                if (cell.center) {
                    doc.text(cell.text, xPos + cell.width / 2, y + 5, { align: 'center' });
                } else {
                    const truncated = doc.splitTextToSize(cell.text, cell.width - 4);
                    doc.text(truncated[0] || '', xPos + 2, y + 5);
                }

                xPos += cell.width;
            });

            y += rowHeight;
        });

        // Légende
        if (y > 220) {
            doc.addPage();
            y = 50;
        } else {
            y += 15;
        }

        doc.setFont(undefined, 'bold');
        doc.setFontSize(10);
        doc.text('Légende:', 20, y);

        doc.setFont(undefined, 'normal');
        y += 7;
        doc.text('01 : Nécessaire', 20, y);
        y += 5;
        doc.text('02 : Recommandé', 20, y);
        y += 5;
        doc.text('03 : À prévoir', 20, y);

        // Signature
        y += 20;
        doc.text(`Fait à ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, 105, y, { align: 'center' });

        y += 15;
        doc.text('L\'agent constatateur', 105, y, { align: 'center' });

        y += 20;
        doc.line(55, y, 155, y);

        // Sauvegarder le PDF
        const fileName = `PV_Constatation_${vin}_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);

        // Enregistrer le PV dans la base de données
        try {
            const pvData = {
                type_pv: 'constatation',
                vin_vehicule: vin,
                id_vehicule: vehiculeInfo?.id_vehicule,
                nom_fichier: fileName,
                donnees_pdf: {
                    vehicule: vehiculeInfo,
                    constatations: constatations,
                    formData: formData,
                    date_generation: new Date().toISOString()
                }
            };

            await axios.post('/api/vehicules/save-pv', pvData);
            console.log('PV enregistré avec succès');
        } catch (error) {
            console.error('Erreur lors de l\'enregistrement du PV:', error);
        }

        // Fermer le modal
        setShowPVModal(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 font-sans flex items-center justify-center">
                <div className="text-gray-500">Chargement des données...</div>
            </div>
        );
    }

    if (!vehiculeInfo) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 font-sans flex items-center justify-center">
                <div className="text-red-500">Véhicule non trouvé</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8 font-sans">
            {/* Header */}
            <div className="mb-8">
                <button
                    onClick={() => navigate('/documents')}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4"
                >
                    <ArrowLeft size={20} />
                    Retour aux documents
                </button>

                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold border-b-2 border-blue-600 inline-block pb-1 mb-2">
                            Consultation de constatation
                        </h1>
                        <p className="text-gray-600">Détails de la constatation pour le véhicule VIN: {vin}</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={openPVModal}
                            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors"
                        >
                            <Download size={18} />
                            Générer un PV de constatation technique
                        </button>
                        <button
                            onClick={handleEdit}
                            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md transition-colors"
                        >
                            <Edit size={18} />
                            Modifier la constatation
                        </button>
                    </div>
                </div>
            </div>

            {/* Informations du véhicule */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-lg font-semibold mb-4 text-gray-800 flex items-center gap-2">
                    <Car size={20} />
                    Informations du véhicule
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                    <div>
                        <span className="font-medium text-gray-600">Marque:</span>
                        <p className="font-semibold">{vehiculeInfo.marque_vehicule}</p>
                    </div>
                    <div>
                        <span className="font-medium text-gray-600">Type:</span>
                        <p className="font-semibold">{vehiculeInfo.type_vehicule}</p>
                    </div>
                    <div>
                        <span className="font-medium text-gray-600">Genre:</span>
                        <p className="font-semibold">{vehiculeInfo.genre_vehicule}</p>
                    </div>
                    <div>
                        <span className="font-medium text-gray-600">Immatriculation:</span>
                        <p className="font-semibold">{vehiculeInfo.im_vehicule}</p>
                    </div>
                    <div>
                        <span className="font-medium text-gray-600">Source d'énergie:</span>
                        <p className="font-semibold">{vehiculeInfo.source_energie}</p>
                    </div>
                </div>
            </div>

            {/* Détails des constatations */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="bg-slate-800 p-4 text-white flex items-center gap-2">
                    <FileText size={20} />
                    <h2 className="text-xl font-bold">Défaillances constatées</h2>
                </div>

                {constatations.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        <AlertCircle size={48} className="mx-auto mb-4 text-gray-300" />
                        <p>Aucune défaillance constatée pour ce véhicule</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-100 border-b">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Système</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Défaillance</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Pièces</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Unité</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Qté</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Observation</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Priorité</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {constatations.map((constatation, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 font-medium">{constatation.systeme}</td>
                                        <td className="px-4 py-3">{constatation.defaillance}</td>
                                        <td className="px-4 py-3">{constatation.pieces}</td>
                                        <td className="px-4 py-3">{constatation.unite}</td>
                                        <td className="px-4 py-3">{constatation.quantite}</td>
                                        <td className="px-4 py-3 max-w-xs">
                                            <div className="truncate" title={constatation.observation}>
                                                {constatation.observation}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${constatation.priorite === '01' ? 'bg-red-100 text-red-800' :
                                                constatation.priorite === '02' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-green-100 text-green-800'
                                                }`}>
                                                {constatation.priorite === '01' ? 'Nécessaire' :
                                                    constatation.priorite === '02' ? 'Recommandé' :
                                                        'À prévoir'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            <div className="flex items-center gap-1">
                                                <Calendar size={14} />
                                                {new Date(constatation.date_constatation).toLocaleDateString('fr-FR')}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Résumé */}
            {constatations.length > 0 && (
                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-800 mb-2">Résumé de la constatation</h3>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                            <span className="text-gray-600">Total des défaillances:</span>
                            <span className="ml-2 font-bold">{constatations.length}</span>
                        </div>
                        <div>
                            <span className="text-gray-600">Priorité haute:</span>
                            <span className="ml-2 font-bold text-red-600">
                                {constatations.filter(c => c.priorite === '01').length}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-600">Date de dernière constatation:</span>
                            <span className="ml-2 font-bold">
                                {new Date(Math.max(...constatations.map(c => new Date(c.date_constatation)))).toLocaleDateString('fr-FR')}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal PV */}
            {showPVModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        {/* Header du modal */}
                        <div className="bg-blue-600 text-white p-6 rounded-t-lg">
                            <div className="flex justify-between items-center">
                                <h2 className="text-2xl font-bold">PV de constatation technique</h2>
                                <button
                                    onClick={closePVModal}
                                    className="text-white hover:text-gray-200 transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                        </div>

                        {/* Corps du modal */}
                        <div className="p-6">
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                                    Procédé à la constatation du véhicule {vehiculeInfo?.im_vehicule} - Ministère: {vehiculeInfo?.ministere}
                                </h3>
                            </div>

                            <div className="mb-6">
                                <p className="text-gray-700 leading-relaxed">
                                    L'an <input type="text" name="anneeTexte" value={formData.anneeTexte} onChange={handleInputChange} placeholder="ex: deux mil vingt" className="border-b border-gray-400 mx-1 w-24 focus:outline-none focus:border-blue-500" /> et le <input type="text" name="dateTexte" value={formData.dateTexte} onChange={handleInputChange} placeholder="ex: treize octobre" className="border-b border-gray-400 mx-1 w-32 focus:outline-none focus:border-blue-500" /> à <input type="text" name="heureTexte" value={formData.heureTexte} onChange={handleInputChange} placeholder="ex: douze heures" className="border-b border-gray-400 mx-1 w-28 focus:outline-none focus:border-blue-500" />, suite à votre lettre en date du <input type="text" name="dateLettre" value={formData.dateLettre} onChange={handleInputChange} placeholder="ex: 16 janvier 2020" className="border-b border-gray-400 mx-1 w-32 focus:outline-none focus:border-blue-500" />, concernant l'entretien et réparation de ladite voiture et suivant l'instruction N°<input type="text" name="instructionNumero" value={formData.instructionNumero} onChange={handleInputChange} placeholder="ex: 26-MFB" className="border-b border-gray-400 mx-1 w-24 focus:outline-none focus:border-blue-500" />/{vehiculeInfo?.direction || ''}/{vehiculeInfo?.service || ''}/DPE/SCGA du <input type="date" name="instructionDate" value={formData.instructionDate} onChange={handleInputChange} className="border-b border-gray-400 mx-1 focus:outline-none focus:border-blue-500" />, le Chef de bureau de Contrôle et de Suivi des Véhicules Administratifs a procédé à la constatation technique du véhicule administratif ci-après, selon la Fiche de Diagnostic Technique N°:
                                </p>
                            </div>

                            {/* Tableau informations véhicule */}
                            <div className="mb-6">
                                <table className="w-full border-collapse border border-gray-300">
                                    <tbody>
                                        <tr className="border border-gray-300">
                                            <td className="border border-gray-300 p-2 bg-gray-100 font-semibold">Marque:</td>
                                            <td className="border border-gray-300 p-2">{vehiculeInfo?.marque_vehicule}</td>
                                            <td className="border border-gray-300 p-2 bg-gray-100 font-semibold">Type:</td>
                                            <td className="border border-gray-300 p-2">{vehiculeInfo?.type_vehicule}</td>
                                        </tr>
                                        <tr className="border border-gray-300">
                                            <td className="border border-gray-300 p-2 bg-gray-100 font-semibold">Numéro de série:</td>
                                            <td className="border border-gray-300 p-2">{vin}</td>
                                            <td className="border border-gray-300 p-2 bg-gray-100 font-semibold">Genre:</td>
                                            <td className="border border-gray-300 p-2">{vehiculeInfo?.genre_vehicule}</td>
                                        </tr>
                                        <tr className="border border-gray-300">
                                            <td className="border border-gray-300 p-2 bg-gray-100 font-semibold">Numéro d'immatriculation:</td>
                                            <td className="border border-gray-300 p-2">{vehiculeInfo?.im_vehicule}</td>
                                            <td className="border border-gray-300 p-2 bg-gray-100 font-semibold">Numéro moteur:</td>
                                            <td className="border border-gray-300 p-2">
                                                <input type="text" name="numMoteur" value={formData.numMoteur} onChange={handleInputChange} placeholder="N/A" className="w-full focus:outline-none focus:border-blue-500" />
                                            </td>
                                        </tr>
                                        <tr className="border border-gray-300">
                                            <td className="border border-gray-300 p-2 bg-gray-100 font-semibold">Source d'énergie:</td>
                                            <td className="border border-gray-300 p-2">{vehiculeInfo?.source_energie}</td>
                                            <td className="border border-gray-300 p-2 bg-gray-100 font-semibold">Année de mise en circulation:</td>
                                            <td className="border border-gray-300 p-2">{vehiculeInfo?.annee_circulation}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            {/* Boutons d'action */}
                            <div className="flex justify-end gap-4 mt-8">
                                <button
                                    onClick={closePVModal}
                                    className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={generatePDFWithModal}
                                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                                >
                                    <Download size={18} />
                                    Générer le Procès Verbal
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ConstatationView;
