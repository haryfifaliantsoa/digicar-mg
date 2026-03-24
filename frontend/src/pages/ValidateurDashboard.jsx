import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ValidateurDashboard = ({ administrateur }) => {
  const [vehiclesEnAttente, setVehiclesEnAttente] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  useEffect(() => {
    fetchVehiclesEnAttente();
  }, []);

  const fetchVehiclesEnAttente = async () => {
    try {
      const res = await axios.get('/api/validateur/vehicules-en-attente');
      setVehiclesEnAttente(res.data);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleValidation = async (vehicleId, action, commentaire = '') => {
    try {
      const endpoint = action === 'valider' 
        ? `/api/validateur/valider-reparation/${vehicleId}`
        : `/api/validateur/rejeter-reparation/${vehicleId}`;
      
      const payload = action === 'valider' 
        ? { commentaire_validation: commentaire }
        : { motif_rejet: commentaire, commentaire_validation: commentaire };

      await axios.post(endpoint, payload);
      
      // Rafraîchir la liste
      fetchVehiclesEnAttente();
      setSelectedVehicle(null);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  if (loading) {
    return <div className="p-8">Chargement...</div>;
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Tableau de Bord Validateur Technique
        </h1>
        <p className="text-gray-600">
          Bienvenue, {administrateur.nom_admin} - {administrateur.role.replace('_', ' ')}
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">En Attente</h3>
          <p className="text-3xl font-bold text-blue-600">{vehiclesEnAttente.length}</p>
          <p className="text-sm text-gray-600">Véhicules à valider</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Validés Aujourd'hui</h3>
          <p className="text-3xl font-bold text-green-600">0</p>
          <p className="text-sm text-gray-600">Réparations approuvées</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-red-500">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Rejetés Aujourd'hui</h3>
          <p className="text-3xl font-bold text-red-600">0</p>
          <p className="text-sm text-gray-600">Dossiers refusés</p>
        </div>
      </div>

      {/* Liste des véhicules en attente */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Véhicules en Attente de Validation</h2>
        </div>
        
        {vehiclesEnAttente.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            Aucun véhicule en attente de validation
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Véhicule
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    N° Châssis
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Motif
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {vehiclesEnAttente.map((vehicle) => (
                  <tr key={vehicle.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {vehicle.marque} {vehicle.modele}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{vehicle.numero_chassis}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{vehicle.motif_constatation || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        En attente
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => setSelectedVehicle(vehicle)}
                        className="text-indigo-600 hover:text-indigo-900 mr-3"
                      >
                        Examiner
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal d'examen */}
      {selectedVehicle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Examen du Véhicule</h3>
              <button
                onClick={() => setSelectedVehicle(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-semibold">Informations du véhicule</h4>
                <p><strong>Marque:</strong> {selectedVehicle.marque} {selectedVehicle.modele}</p>
                <p><strong>N° Châssis:</strong> {selectedVehicle.numero_chassis}</p>
                <p><strong>Motif:</strong> {selectedVehicle.motif_constatation}</p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Pièces jointes</h4>
                <div className="space-y-2">
                  {selectedVehicle.fichier_constatation && (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm">📄 Constatation de véhicule</span>
                      <button className="text-blue-600 text-sm hover:underline">Voir</button>
                    </div>
                  )}
                  {selectedVehicle.fichier_visa && (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm">📄 Visa de bon de commande</span>
                      <button className="text-blue-600 text-sm hover:underline">Voir</button>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Commentaire de validation</h4>
                <textarea
                  className="w-full p-2 border rounded-md"
                  rows="3"
                  placeholder="Ajoutez votre commentaire..."
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => handleValidation(selectedVehicle.id, 'valider')}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  ✅ Valider la réparation
                </button>
                <button
                  onClick={() => handleValidation(selectedVehicle.id, 'rejeter')}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  ❌ Rejeter
                </button>
                <button
                  onClick={() => setSelectedVehicle(null)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ValidateurDashboard;
