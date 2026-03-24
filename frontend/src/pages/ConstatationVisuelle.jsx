import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Search, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ConstatationVisuelle = () => {
    const navigate = useNavigate();
    const [vin, setVin] = useState('');
    const [vehiculeInfo, setVehiculeInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [rows, setRows] = useState([
        { systeme: '', defaillance: '', piece: '', unite: 'Nbre', qte: 1, observation: '', priorite: '01' }
    ]);

    // Recherche du véhicule par VIN
    const searchVehicule = async () => {
        if (!vin.trim()) return;

        setLoading(true);
        try {
            const response = await axios.get(`/api/vehicules/vin/${vin}`);
            setVehiculeInfo(response.data);
        } catch (error) {
            console.error('Erreur lors de la recherche du véhicule:', error);
            setVehiculeInfo(null);
            alert('Véhicule non trouvé');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (index, field, value) => {
        const newRows = [...rows];
        newRows[index][field] = value;
        setRows(newRows);
    };

    const addRow = () => {
        setRows([...rows, { systeme: '', defaillance: '', piece: '', unite: 'Nbre', qte: 1, observation: '', priorite: '01' }]);
    };

    const removeRow = (index) => {
        setRows(rows.filter((_, i) => i !== index));
    };

    // Vérifier si le véhicule a déjà été diagnostiqué
    const checkExistingConstatation = async (vin) => {
        try {
            const response = await axios.get(`/api/vehicules/constatations/${vin}`);
            return response.data.length > 0;
        } catch (error) {
            console.error('Erreur lors de la vérification des constatations:', error);
            return false;
        }
    };

    const handleSubmit = async () => {
        if (!vehiculeInfo) {
            alert('Veuillez d\'abord rechercher un véhicule');
            return;
        }

        // Filtrer les lignes vides
        const validRows = rows.filter(row => row.systeme.trim() !== '');

        if (validRows.length === 0) {
            alert('Veuillez ajouter au moins une défaillance');
            return;
        }

        // Vérifier si le véhicule a déjà été diagnostiqué
        const hasExistingConstatation = await checkExistingConstatation(vin);
        if (hasExistingConstatation) {
            alert('Vous avez déjà diagnostiqué ce véhicule');
            return;
        }

        try {
            const response = await axios.post('/api/vehicules/constatations', {
                vin: vin,
                constatations: validRows
            });

            alert('Constatation enregistrée avec succès!');
            console.log('Réponse du serveur:', response.data);

            // Réinitialiser le formulaire
            setRows([{ systeme: '', defaillance: '', piece: '', unite: 'Nbre', qte: 1, observation: '', priorite: '01' }]);
            setVin('');
            setVehiculeInfo(null);

            navigate('/documents');
        } catch (error) {
            console.error('Erreur lors de l\'enregistrement:', error);
            alert('Erreur lors de l\'enregistrement: ' + (error.response?.data?.message || error.message));
        }
    };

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

                <h1 className="text-2xl font-bold border-b-2 border-blue-600 inline-block pb-1 mb-2">
                    Constatation de véhicule
                </h1>
                <p className="text-gray-600">Veuillez détailler votre constat dans le formulaire ci-après:</p>
            </div>

            {/* Section Véhicule à diagnostiquer */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-lg font-semibold mb-4 text-gray-800">Véhicule à diagnostiquer</h2>

                <div className="flex gap-4 mb-6">
                    <div className="flex-1">
                        <div className="relative">
                            <input
                                type="text"
                                value={vin}
                                onChange={(e) => setVin(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && searchVehicule()}
                                placeholder="N°VIN"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none"
                            />
                            <button
                                onClick={searchVehicule}
                                disabled={loading}
                                className="absolute right-2 top-2 p-2 text-blue-600 hover:text-blue-800"
                            >
                                <Search size={20} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Informations du véhicule */}
                {vehiculeInfo && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h3 className="font-semibold text-blue-800 mb-3">Informations du véhicule</h3>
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
                )}
            </div>

            {/* Formulaire tableau */}
            <div className="max-w-7xl mx-auto bg-white shadow-md rounded-lg overflow-hidden">
                <div className="bg-slate-800 p-4 text-white flex justify-between items-center">
                    <h2 className="text-xl font-bold">Saisie des Travaux et Défaillances</h2>
                    <button onClick={addRow} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md transition">
                        <Plus size={18} /> Ajouter une ligne
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-100 text-gray-700 uppercase text-xs">
                                <th className="p-3 border">Système</th>
                                <th className="p-3 border">Défaillance</th>
                                <th className="p-3 border">Pièces</th>
                                <th className="p-3 border w-24">Unité</th>
                                <th className="p-3 border w-20">Qté</th>
                                <th className="p-3 border">Observation</th>
                                <th className="p-3 border w-32">Priorité</th>
                                <th className="p-3 border w-16"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    <td className="p-2 border">
                                        <input
                                            type="text"
                                            value={row.systeme}
                                            onChange={(e) => handleChange(index, 'systeme', e.target.value)}
                                            className="w-full p-1 border rounded"
                                            placeholder="ex: Moteur"
                                        />
                                    </td>
                                    <td className="p-2 border">
                                        <input
                                            type="text"
                                            value={row.defaillance}
                                            onChange={(e) => handleChange(index, 'defaillance', e.target.value)}
                                            className="w-full p-1 border rounded"
                                        />
                                    </td>
                                    <td className="p-2 border">
                                        <input
                                            type="text"
                                            value={row.piece}
                                            onChange={(e) => handleChange(index, 'piece', e.target.value)}
                                            className="w-full p-1 border rounded"
                                        />
                                    </td>
                                    <td className="p-2 border">
                                        <select
                                            value={row.unite}
                                            onChange={(e) => handleChange(index, 'unite', e.target.value)}
                                            className="w-full p-1 border rounded"
                                        >
                                            <option value="Nbre">Nbre</option>
                                            <option value="Litre">Litre</option>
                                            <option value="Jeu">Jeu</option>
                                        </select>
                                    </td>
                                    <td className="p-2 border">
                                        <input
                                            type="number"
                                            value={row.qte}
                                            onChange={(e) => handleChange(index, 'qte', e.target.value)}
                                            className="w-full p-1 border rounded"
                                        />
                                    </td>
                                    <td className="p-2 border">
                                        <textarea
                                            value={row.observation}
                                            onChange={(e) => handleChange(index, 'observation', e.target.value)}
                                            className="w-full p-1 border rounded h-10"
                                        />
                                    </td>
                                    <td className="p-2 border">
                                        <select
                                            value={row.priorite}
                                            onChange={(e) => handleChange(index, 'priorite', e.target.value)}
                                            className="w-full p-1 border rounded"
                                        >
                                            <option value="01">01 : Nécessaire</option>
                                            <option value="02">02 : Recommandé</option>
                                            <option value="03">03 : À prévoir</option>
                                        </select>
                                    </td>
                                    <td className="p-2 border text-center">
                                        <button onClick={() => removeRow(index)} className="text-red-500 hover:text-red-700">
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 bg-gray-100 flex justify-end">
                    <button
                        onClick={handleSubmit}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md font-bold shadow-lg"
                    >
                        <Save size={18} /> Enregistrer le rapport
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConstatationVisuelle;