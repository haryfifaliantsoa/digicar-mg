import React from 'react';
import { Search, Bell, PlusCircle, FileText, Car, Mail, Phone, MapPin } from 'lucide-react'; // Installez lucide-react ou utilisez des SVG
import Login from './Login';
import { useNavigate } from 'react-router-dom';
import VehiclesChart from '../components/VehiclesChart';
import Footer from '../components/Footer';


const Home = ({ administrateur, setAdmin }) => {
    const navigate = useNavigate();
    // Si l'admin n'est pas connecté, le composant Login sera géré par votre logique de redirection actuelle
    if (!administrateur) {
        return <Login setAdmin={setAdmin} />;
    }

    // Si l'administrateur est connecté, on affiche le tableau de bord
    return (
        <div className="min-h-[calc(100vh-4rem)] bg-gray-100 font-sans flex flex-col">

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

            {/* 2. BANNER */}

            <div className="relative h-32 bg-blue-900 overflow-hidden flex items-center px-12">
                <div className="absolute inset-0 opacity-30 bg-cover bg-center grayscale" style={{ backgroundImage: "url('../../image/lifan x60 front.jpg')" }}></div>
                <p className="relative z-10 text-white text-lg font-medium max-w-2xl text-[16px]">
                    <span className="text-yellow-400 font-bold">DigiCar</span> est une plateforme en ligne permettant de gérer facilement les dossiers des véhicules administratifs au sein de la région Haute Matsiatra.
                </p>
            </div>

            <div className="max-w-7xl mx-auto px-8 mt-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Tableau de bord professionnel</h2>

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* GAUCHE : STATS ET TABLEAU */}
                    <div className="flex-1">
                        <div className="mb-4">
                            <select className="bg-white border rounded px-3 py-1 text-sm shadow-sm">
                                <option>30 derniers jours</option>
                            </select>
                        </div>

                        {/* GRILLE DES CARTES DE STATS */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                            <StatCard title="Nombre total de véhicules recensés" count="10" color="bg-gradient-to-r from-[#c44d4d] to-[#ef5614]" />
                            <StatCard title="Nombre de dossiers en cours" count="2" color="bg-gradient-to-r from-[#4da34d] to-[#57bc19]" />
                            <StatCard title="Nombre de dossiers validés" count="4" color="bg-gradient-to-r from-[#3b89a8] to-[#3c7cd7]" />
                            <StatCard title="Nombre de dossiers rejetés" count="5" color="bg-gradient-to-r from-[#4d5d6d] to-[#859fb9]" />
                        </div>

                        {/* DERNIERS VÉHICULES AJOUTÉS */}
                        <div className="bg-gray-200 rounded-xl p-6 shadow-inner">
                            <div className="flex justify-between mb-4 font-bold text-gray-700 text-sm">
                                <span>Derniers véhicules ajoutés</span>
                                <span>Date d'ajout</span>
                            </div>
                            <div className="space-y-2">
                                <VehicleRow name="LIFAN model LF7160L1" date="06-10-2024 15:32" />
                                <VehicleRow name="DAIHATSU ROCKY F75LVBD" date="06-10-2024 09:47" />
                                <VehicleRow name="MAZDA CAR WVL4B" date="04-10-2024 11:01" />
                            </div>
                            <button className="w-full mt-6 py-2 bg-[#3b5998] text-white rounded-lg text-sm font-medium hover:bg-blue-800 transition">
                                Afficher plus
                            </button>
                        </div>
                    </div>

                    {/* DROITE : ACCÈS RAPIDE */}
                    <div className="lg:w-1/3 flex flex-col items-center ">
                        <div className="w-full bg-gradient-to-r from-[#455a64] to-[#454564] rounded-2xl p-8 text-white relative">
                            {/* Icône décorative style Chrono */}
                            <div className="absolute -top-8 -left-6 bg-white p-2 rounded-full shadow-lg">
                                <img src="../../image/acces-rapide.png" alt="icon" className="w-12 h-12" />
                            </div>

                            <h3 className="text-2xl font-bold text-center mb-8">Accès Rapide</h3>

                            <div className="space-y-4">
                                <QuickAction icon={<PlusCircle size={20} className="text-blue-600" />} text="Nouveau dossier" onClick={() => navigate('/documents')}/>
                                <QuickAction icon={<Car size={20} className="text-blue-600" />} text="Recensement de véhicules" onClick={() => navigate('/recensement')} />
                                <QuickAction icon={<FileText size={20} className="text-yellow-600" />} text="Générer Quitus" onClick={() => navigate('/documents')}/>
                            </div>
                        </div>
                    </div>
                </div>

                {/* DROITE : CHARTE GRAPHIQUE */}
                <div className="mt-8">
                    <h2 className="text-xl font-semibold mb-4">Statistiques des véhicules</h2>
                    <div className="max-w-4xl mx-auto"> {/* Contrôle de la largeur maximale */}
                        <VehiclesChart />
                    </div>
                </div>


                {/* 3. SECTION À PROPOS (Image 002) */}
                <div className="mt-16 bg-white shadow-lg shadow-gray-500/50 p-8 rounded-sm">
                    <h3 className="text-xl font-bold mb-8">A propos de la Direction Générale du Budget et des Finances</h3>

                    {/* Profil Principal */}
                    <div className="flex flex-col md:flex-row mb-6 bg-gradient-to-r from-[#3b5998] to-[#401852] text-white overflow-hidden rounded-sm">
                        <div className="md:w-1/4 bg-gray-200">
                            <img src="../../image/BOTOTSARA.jpg" alt="Jerry" className="w-full h-full object-cover" />
                        </div>
                        <div className="p-6 flex-1 relative">
                            <h4 className="text-2xl font-bold uppercase">BOTOTSARA MBOLATINA Lucien James</h4>
                            <p className="text-yellow-400 font-medium italic mb-4">Directeur Général du Budget et des Finances</p>
                            <div className="text-sm space-y-1">
                                <p className="flex items-center gap-2"><Mail size={14} /> dgbf@dgbf.mg</p>
                                <p className="flex items-center gap-2"><Phone size={14} /> SP : 020 76 226 36</p>
                                <p className="flex items-center gap-2"><MapPin size={14} /> Antaninarenina</p>
                                <p>Porte : 122</p>
                            </div>
                            <img src="../../image/2160px-MEF_Madagascar_2024.png" alt="MEF" className="absolute top-4 right-4 w-28 opacity-80 hidden min-[881px]:block" />
                        </div>
                    </div>

                    {/* Profils Secondaires */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <SecondaryProfile
                            name="RANDRIAMBOLANIRINA Guy Patrick"
                            title="Directeur du Patrimoine de l'État"
                            color="bg-gradient-to-r from-[#d4c711] to-[#ab8127]"
                            email="dpe@dgbf.mg"
                            location="Antaninarenina"
                            porte="271"
                        />
                        <SecondaryProfile
                            name="RAMANANTSOA Harimanana"
                            title="Chef du service du suivi et contrôle des véhicules administratifs"
                            color="bg-gradient-to-r from-[#78909c] to-[#7054b0]"
                            email="sscva.dpe@dgbf.mg"
                            location="Andraharo"
                            phone="034 46 537 06"
                            porte="212"
                        />
                    </div>

                    {/* Liens Utiles */}
                    <div className="mt-12 text-center">
                        <p className="font-bold text-sm mb-4">LIENS UTILES</p>
                        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-bold text-blue-800 underline">
                            <a href="https://www.mef.gov.mg/">Ministère de l'Economie et des Finances</a>
                            <a href="https://www.mef.gov.mg/dgcf/">Direction Générale du Contrôle Financier</a>
                            <a href="http://www.tresorpublic.mg/">Direction Générale du Trésor</a>
                            <a href="https://www.impots.mg/accueil">Direction Générale des Impôts</a>
                            <a href="https://www.douanes.gov.mg/">Direction Générale des Douanes</a>

                            <a href="http://www.armp.mg/">Autorité de Régulation des Marchés Publics</a>
                            <a href="https://www.mef.gov.mg/dgep/">Direction Générale de l'économie et Plan</a>

                        </div>
                    </div>
                </div>
            </div>

            <div className='py-10'></div>
            <Footer className='mt-auto' />


        </div>
    );
};

// --- COMPOSANTS INTERNES POUR LA LISIBILITÉ ---

const StatCard = ({ title, count, color }) => (
    <div className={`${color} p-4 rounded-xl text-white flex justify-between items-center shadow-md`}>
        <p className="text-sm font-medium max-w-[150px] leading-tight">{title}</p>
        <span className="text-3xl font-bold">{count}</span>
    </div>
);

const VehicleRow = ({ name, date }) => (
    <div className="bg-gray-300 p-3 rounded flex justify-between text-xs font-medium text-gray-800">
        <span>{name}</span>
        <span>{date}</span>
    </div>
);

const QuickAction = ({ icon, text, onClick }) => (
    <div onClick={onClick} className="bg-white rounded-lg p-3 flex items-center gap-4 text-gray-800 cursor-pointer hover:bg-gray-100 transition shadow-md">
        <div className="bg-gray-100 p-1 rounded-md">{icon}</div>
        <span className="text-sm font-bold">{text}</span>
    </div>
);

const SecondaryProfile = ({ name, title, color, email, location, porte, phone }) => (
    <div className={`${color} p-6 text-white rounded-sm`}>
        <h4 className="text-xl font-bold uppercase mb-1 leading-tight">{name}</h4>
        <p className="text-sm font-bold mb-4 opacity-90">{title}</p>
        <div className="text-xs space-y-1 opacity-90">
            <p className="flex items-center gap-2"><Mail size={12} /> {email}</p>
            {phone && <p className="flex items-center gap-2"><Phone size={12} /> {phone}</p>}
            <p className="flex items-center gap-2"><MapPin size={12} /> {location}</p>
            <p>Porte : {porte}</p>
        </div>
    </div>
);

export default Home;