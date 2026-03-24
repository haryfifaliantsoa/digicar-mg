import React, { useState, useEffect } from 'react';
import { FileText, Printer, Info, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ListeQuitus = () => {
    const navigate = useNavigate();
    const [quitus, setQuitus] = useState([]);
    const [ministeres, setMinisteres] = useState([]);
    const [selectedAnnee, setSelectedAnnee] = useState('Tout');
    const [selectedMinistere, setSelectedMinistere] = useState('Tout');
    const [loading, setLoading] = useState(true);

    // Générer les années de 2000 à 2030
    const annees = Array.from({ length: 31 }, (_, i) => 2000 + i);

    useEffect(() => {
        fetchMinisteres();
        fetchQuitus();
    }, []);

    useEffect(() => {
        fetchQuitus();
    }, [selectedAnnee, selectedMinistere]);

    const fetchMinisteres = async () => {
        try {
            const response = await axios.get('/api/vehicules/quitus/ministeres');
            setMinisteres(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des ministères:', error);
        }
    };

    const fetchQuitus = async () => {
        setLoading(true);
        try {
            const params = {};
            if (selectedAnnee !== 'Tout') params.annee = selectedAnnee;
            if (selectedMinistere !== 'Tout') params.ministere = selectedMinistere;

            const response = await axios.get('/api/vehicules/quitus/liste', { params });
            setQuitus(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des quitus:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="sticky top-0 z-30 bg-white shadow-sm p-4 flex items-center justify-between px-8">
                <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 w-1/3 border border-gray-200">
                    <input
                        type="text"
                        placeholder="Rechercher"
                        className="bg-transparent outline-none w-full text-sm"
                    />
                </div>
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <div className="w-6 h-6 bg-blue-700 rounded-full"></div>
                    </div>
                    <img src="../../image/2160px-MEF_Madagascar_2024.png" alt="Logo" className="h-10 w-10 object-contain" />
                </div>
            </div>

            <div className='max-w-7xl mx-auto px-8 mt-8'>
                <header className="mb-8">
                    <button
                        onClick={() => navigate('/documents')}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4"
                    >
                        <ArrowLeft size={20} />
                        Retour aux documents
                    </button>
                    <h1 className="text-2xl font-bold border-b-2 border-blue-600 inline-block pb-1 mb-6">
                        Documents & Procès-Verbaux
                    </h1>
                    <h2 className="text-blue-800 font-semibold text-lg mb-4">Les Quitus générés</h2>

                    <div className="flex gap-4 items-center">
                        <div className="flex items-center gap-2 text-sm">
                            <label>Année</label>
                            <select 
                                value={selectedAnnee}
                                onChange={(e) => setSelectedAnnee(e.target.value)}
                                className="border rounded px-2 py-1 bg-white outline-none focus:ring-1 focus:ring-blue-400"
                            >
                                <option value="Tout">Tout</option>
                                {annees.map(annee => (
                                    <option key={annee} value={annee}>{annee}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <label>Ministère</label>
                            <select 
                                value={selectedMinistere}
                                onChange={(e) => setSelectedMinistere(e.target.value)}
                                className="border rounded px-2 py-1 bg-white outline-none focus:ring-1 focus:ring-blue-400"
                            >
                                <option value="Tout">Tout</option>
                                {ministeres.map((ministere, index) => (
                                    <option key={index} value={ministere}>{ministere}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </header>

                {/* Tableau des quitus */}
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center text-gray-500">
                            Chargement des quitus...
                        </div>
                    ) : quitus.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p>Aucun quitus trouvé pour ces critères</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-100 border-b">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Ministère</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Année</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Nombre de véhicules</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Date de génération</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {quitus.map((quitusItem) => (
                                        <tr key={quitusItem.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 font-medium">
                                                {quitusItem.ministere}
                                            </td>
                                            <td className="px-4 py-3">
                                                {quitusItem.annee}
                                            </td>
                                            <td className="px-4 py-3">
                                                {quitusItem.nombre_vehicules}
                                            </td>
                                            <td className="px-4 py-3">
                                                {new Date(quitusItem.date_generation).toLocaleDateString('fr-FR')}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex gap-2">
                                                    <button
                                                        className="flex items-center gap-1 bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600"
                                                        title="Télécharger le PDF"
                                                    >
                                                        <FileText size={14} />
                                                        PDF
                                                    </button>
                                                    <button
                                                        className="flex items-center gap-1 bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600"
                                                        title="Imprimer"
                                                    >
                                                        <Printer size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ListeQuitus;