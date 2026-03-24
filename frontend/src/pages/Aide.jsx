import React, { useState } from 'react';
import { HelpCircle, BookOpen, Settings, FileText, ClipboardList, Search, Wrench, Eye, FolderSearch, LayoutDashboard } from 'lucide-react';

const Aide = () => {
    const [activeSection, setActiveSection] = useState('general');

    const sections = {
        general: {
            title: 'Guide Général',
            icon: <BookOpen className="w-5 h-5" />,
            content: (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-xl font-semibold mb-3 text-blue-600">Bienvenue dans DigiCar</h3>
                        <p className="text-gray-700 mb-4">
                            DigiCar est une application de gestion de parc automobile conçue pour simplifier le suivi des véhicules,
                            la gestion des documents et le traitement des demandes de réparation.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-3 text-gray-800">Rôles dans l'application</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                <h5 className="font-semibold text-blue-800 mb-2">👑 Administrateur</h5>
                                <ul className="text-sm text-gray-700 space-y-1">
                                    <li>• Gestion complète du parc automobile</li>
                                    <li>• Recensement des véhicules</li>
                                    <li>• Création des documents et PV</li>
                                    <li>• Demandes de réparation</li>
                                    <li>• Constatations visuelles</li>
                                </ul>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                <h5 className="font-semibold text-green-800 mb-2">🔧 Valideur Technique</h5>
                                <ul className="text-sm text-gray-700 space-y-1">
                                    <li>• Validation des demandes de réparation</li>
                                    <li>• Suivi des dossiers en cours</li>
                                    <li>• Consultation des constatations</li>
                                    <li>• Gestion des statuts de traitement</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-3 text-gray-800">Navigation</h4>
                        <p className="text-gray-700 mb-3">
                            Utilisez le menu de navigation en haut de page pour accéder aux différentes fonctionnalités.
                            Les options disponibles varient selon votre rôle.
                        </p>
                        <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                            <p className="text-sm text-yellow-800">
                                💡 <strong>Astuce :</strong> Sur mobile, le menu s'affiche sous forme d'icônes en bas de page.
                            </p>
                        </div>
                    </div>
                </div>
            )
        },
        recensement: {
            title: 'Recensement des Véhicules',
            icon: <ClipboardList className="w-5 h-5" />,
            content: (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-xl font-semibold mb-3 text-blue-600">Comment recenser un véhicule</h3>
                        <ol className="space-y-3">
                            <li className="flex items-start">
                                <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 mt-0.5">1</span>
                                <div>
                                    <strong>Accédez à la page Recensement</strong>
                                    <p className="text-gray-600 text-sm mt-1">Cliquez sur "Recensement" dans le menu de navigation</p>
                                </div>
                            </li>
                            <li className="flex items-start">
                                <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 mt-0.5">2</span>
                                <div>
                                    <strong>Remplissez le formulaire</strong>
                                    <p className="text-gray-600 text-sm mt-1">Complétez toutes les informations requises : marque, modèle, immatriculation, etc.</p>
                                </div>
                            </li>
                            <li className="flex items-start">
                                <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 mt-0.5">3</span>
                                <div>
                                    <strong>Ajoutez des documents</strong>
                                    <p className="text-gray-600 text-sm mt-1">Téléchargez les documents nécessaires (carte grise, assurances, etc.)</p>
                                </div>
                            </li>
                            <li className="flex items-start">
                                <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 mt-0.5">4</span>
                                <div>
                                    <strong>Enregistrez</strong>
                                    <p className="text-gray-600 text-sm mt-1">Cliquez sur "Enregistrer" pour ajouter le véhicule au parc</p>
                                </div>
                            </li>
                        </ol>
                    </div>

                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <h4 className="font-semibold text-green-800 mb-2">✅ Bonnes pratiques</h4>
                        <ul className="text-sm text-gray-700 space-y-1">
                            <li>• Vérifiez que le numéro VIN est correct</li>
                            <li>• Prenez des photos claires du véhicule</li>
                            <li>• Conservez une copie des documents importants</li>
                            <li>• Mettez à jour les informations régulièrement</li>
                        </ul>
                    </div>
                </div>
            )
        },
        documents: {
            title: 'Documents & Procès-Verbaux',
            icon: <FileText className="w-5 h-5" />,
            content: (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-xl font-semibold mb-3 text-blue-600">Gestion des documents</h3>
                        <p className="text-gray-700 mb-4">
                            Cette section vous permet de gérer tous les documents administratifs et procès-verbaux
                            liés aux véhicules du parc.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-3 text-gray-800">Types de documents disponibles</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h5 className="font-semibold mb-2">📋 Documents administratifs</h5>
                                <ul className="text-sm text-gray-700 space-y-1">
                                    <li>• Cartes grises</li>
                                    <li>• Certificats d'immatriculation</li>
                                    <li>• Documents d'assurance</li>
                                    <li>• Contrôle technique</li>
                                </ul>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h5 className="font-semibold mb-2">📝 Procès-Verbaux</h5>
                                <ul className="text-sm text-gray-700 space-y-1">
                                    <li>• PV de réparation</li>
                                    <li>• PV de constatation</li>
                                    <li>• PV de mise en service</li>
                                    <li>• PV de sortie de service</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-3 text-gray-800">Créer un procès-verbal</h4>
                        <ol className="space-y-2">
                            <li>1. Sélectionnez le véhicule concerné</li>
                            <li>2. Choisissez le type de PV à créer</li>
                            <li>3. Remplissez les informations requises</li>
                            <li>4. Générez le document au format PDF</li>
                            <li>5. Sauvegardez et archivez le document</li>
                        </ol>
                    </div>
                </div>
            )
        },
        reparation: {
            title: 'Demandes de Réparation',
            icon: <Wrench className="w-5 h-5" />,
            content: (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-xl font-semibold mb-3 text-blue-600">Processus de demande de réparation</h3>
                        <p className="text-gray-700 mb-4">
                            Soumettez une demande de réparation pour les véhicules nécessitant une intervention
                            technique. Le valideur technique pourra ensuite traiter votre demande.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-3 text-gray-800">Étapes du processus</h4>
                        <div className="space-y-4">
                            <div className="border-l-4 border-blue-500 pl-4">
                                <h5 className="font-semibold text-blue-700">1. Soumission de la demande</h5>
                                <p className="text-gray-600 text-sm mt-1">
                                    L'administrateur remplit le formulaire de demande avec les détails du problème
                                </p>
                            </div>
                            <div className="border-l-4 border-yellow-500 pl-4">
                                <h5 className="font-semibold text-yellow-700">2. Validation technique</h5>
                                <p className="text-gray-600 text-sm mt-1">
                                    Le valideur technique examine la demande et approuve ou refuse l'intervention
                                </p>
                            </div>
                            <div className="border-l-4 border-green-500 pl-4">
                                <h5 className="font-semibold text-green-700">3. Traitement</h5>
                                <p className="text-gray-600 text-sm mt-1">
                                    La réparation est effectuée et le statut est mis à jour en temps réel
                                </p>
                            </div>
                            <div className="border-l-4 border-purple-500 pl-4">
                                <h5 className="font-semibold text-purple-700">4. Clôture</h5>
                                <p className="text-gray-600 text-sm mt-1">
                                    La demande est clôturée avec un rapport final et les documents associés
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                        <h4 className="font-semibold text-orange-800 mb-2">⚠️ Informations importantes</h4>
                        <ul className="text-sm text-gray-700 space-y-1">
                            <li>• Soyez précis dans la description du problème</li>
                            <li>• Joignez des photos si possible</li>
                            <li>• Suivez régulièrement le statut de votre demande</li>
                            <li>• Contactez le valideur technique en cas d'urgence</li>
                        </ul>
                    </div>
                </div>
            )
        },
        constatation: {
            title: 'Constatation Visuelle',
            icon: <Eye className="w-5 h-5" />,
            content: (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-xl font-semibold mb-3 text-blue-600">Réaliser une constatation visuelle</h3>
                        <p className="text-gray-700 mb-4">
                            La constatation visuelle permet de documenter l'état d'un véhicule à un moment donné.
                            C'est essentiel pour le suivi et l'entretien du parc.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-3 text-gray-800">Points à vérifier</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <h5 className="font-semibold mb-2">🔍 Extérieur</h5>
                                <ul className="text-sm text-gray-700 space-y-1">
                                    <li>• Carrosserie (rayures, chocs)</li>
                                    <li>• Pneus (usure, pression)</li>
                                    <li>• Vitres et rétroviseurs</li>
                                    <li>• Phares et feux</li>
                                    <li>• Plaque d'immatriculation</li>
                                </ul>
                            </div>
                            <div>
                                <h5 className="font-semibold mb-2">🔧 Intérieur</h5>
                                <ul className="text-sm text-gray-700 space-y-1">
                                    <li>• Tableau de bord</li>
                                    <li>• Sièges et revêtements</li>
                                    <li>• Équipements de sécurité</li>
                                    <li>• Niveau de carburant</li>
                                    <li>• Propreté générale</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-3 text-gray-800">Processus de constatation</h4>
                        <ol className="space-y-2">
                            <li>1. Sélectionnez le véhicule à inspecter</li>
                            <li>2. Prenez des photos de chaque angle</li>
                            <li>3. Remplissez la grille de contrôle</li>
                            <li>4. Ajoutez des commentaires si nécessaire</li>
                            <li>5. Générez le rapport de constatation</li>
                            <li>6. Archivez le document pour suivi futur</li>
                        </ol>
                    </div>
                </div>
            )
        },
        suivi: {
            title: 'Suivi des Dossiers',
            icon: <FolderSearch className="w-5 h-5" />,
            content: (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-xl font-semibold mb-3 text-blue-600">Tableau de bord de suivi</h3>
                        <p className="text-gray-700 mb-4">
                            Le suivi des dossiers permet de visualiser l'état de toutes les demandes en cours
                            et de leur progression dans le système.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-3 text-gray-800">Statuts des dossiers</h4>
                        <div className="space-y-3">
                            <div className="flex items-center space-x-3">
                                <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
                                <span className="font-medium">En attente</span>
                                <span className="text-gray-600 text-sm">- Nouvelle demande soumise</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-4 h-4 bg-yellow-400 rounded-full"></div>
                                <span className="font-medium">En cours de validation</span>
                                <span className="text-gray-600 text-sm">- En attente d'approbation technique</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-4 h-4 bg-blue-400 rounded-full"></div>
                                <span className="font-medium">Validé</span>
                                <span className="text-gray-600 text-sm">- Approuvé pour réparation</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-4 h-4 bg-orange-400 rounded-full"></div>
                                <span className="font-medium">En traitement</span>
                                <span className="text-gray-600 text-sm">- Réparation en cours</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-4 h-4 bg-green-400 rounded-full"></div>
                                <span className="font-medium">Terminé</span>
                                <span className="text-gray-600 text-sm">- Réparation complétée</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="w-4 h-4 bg-red-400 rounded-full"></div>
                                <span className="font-medium">Rejeté</span>
                                <span className="text-gray-600 text-sm">- Demande refusée</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <h4 className="font-semibold text-blue-800 mb-2">📊 Actions possibles</h4>
                        <ul className="text-sm text-gray-700 space-y-1">
                            <li>• Filtrer par statut ou date</li>
                            <li>• Rechercher un dossier spécifique</li>
                            <li>• Consulter les détails de chaque demande</li>
                            <li>• Télécharger les documents associés</li>
                            <li>• Mettre à jour le statut (pour les valideurs)</li>
                        </ul>
                    </div>
                </div>
            )
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* En-tête */}
                <div className="text-center mb-8">
                    <div className="flex justify-center items-center mb-4">
                        <HelpCircle className="w-12 h-12 text-blue-600 mr-3" />
                        <h1 className="text-3xl font-bold text-gray-800">Centre d'Aide DigiCar</h1>
                    </div>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Trouvez des réponses à vos questions et apprenez à utiliser toutes les fonctionnalités de l'application
                    </p>
                </div>

                {/* Navigation par onglets */}
                <div className="bg-white rounded-lg shadow-sm mb-6">
                    <div className="border-b border-gray-200">
                        <nav className="flex flex-wrap">
                            {Object.entries(sections).map(([key, section]) => (
                                <button
                                    key={key}
                                    onClick={() => setActiveSection(key)}
                                    className={`flex items-center px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                                        activeSection === key
                                            ? 'border-blue-500 text-blue-600 bg-blue-50'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                                >
                                    {section.icon}
                                    <span className="ml-2">{section.title}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Contenu */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    {sections[activeSection].content}
                </div>

                {/* Footer */}
                <div className="mt-8 text-center">
                    <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                        <h3 className="text-lg font-semibold text-blue-800 mb-3">Besoin d'aide supplémentaire ?</h3>
                        <p className="text-gray-700 mb-4">
                            Si vous ne trouvez pas réponse à votre question, n'hésitez pas à contacter votre administrateur système
                            ou le service technique.
                        </p>
                        <div className="flex justify-center space-x-4">
                            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                📧 Contacter le support
                            </button>
                            <button className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                                📞 Appeler l'assistance
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Aide;
