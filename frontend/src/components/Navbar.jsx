import axios from 'axios';
import React, { useState, useRef, useEffect } from 'react';
// 1. Remplacez Link par NavLink
import { NavLink, useNavigate, Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    ClipboardList,
    FileText,
    FolderSearch,
    HelpCircle,
    UserCircle,
    LogOut,
    ChevronDown,
    Mail,
    Shield
} from 'lucide-react';


const Navbar = ({ administrateur, setAdmin }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const profileMenuRef = useRef(null);

    // Fonction utilitaire pour gérer la classe active
    const activeLink = ({ isActive }) => {
        return isActive ? "text-yellow-300" : "hover:text-yellow-300 transition-colors";
    };

    // Fermer le menu déroulant quand on clique en dehors
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
                setShowProfileMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLogout = async () => {
        const confirmation = window.confirm("Voulez-vous vraiment vous déconnecter ?");
        if (confirmation) {
            try {
                await axios.post("/api/auth/logout");
                setAdmin(null);
                navigate("/");
            } catch (error) {
                console.error("Erreur lors de la déconnexion", error);
                alert("Une erreur est survenue lors de la déconnexion.");
            }
        }
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case 'administrateur':
                return 'Administrateur';
            case 'validateur_technique':
                return 'Validateur Technique';
            default:
                return role;
        }
    };

    return (
        <nav className='bg-gradient-to-r from-[#3b5da6] to-[#522c9a] p-4 text-white shadow-md'>
            <div className='max-w-7xl mx-auto flex flex-wrap justify-between items-center'>

                {/* Logo */}
                <Link to="/" className="font-bold text-xl flex-shrink-0">
                    Digi<span className='text-yellow-300'>Car</span>
                </Link>

                {/* Liens de navigation centraux (Version Bureau) */}
                {administrateur && (
                    <div className="hidden lg:flex space-x-6 text-sm font-medium">
                        {/* Liens pour l'administrateur */}
                        {administrateur.role === 'administrateur' && (
                            <>
                                <NavLink to="/" end className={activeLink}>Tableau de bord</NavLink>
                                <NavLink to="/recensement" className={activeLink}>Recensement</NavLink>
                                <NavLink
                                    to="/documents"
                                    className={({ isActive }) =>
                                        location.pathname.startsWith('/documents') ? "text-yellow-300" : "hover:text-yellow-300 transition-colors"
                                    }
                                >
                                    Documents & Procès-Verbaux
                                </NavLink>
                                <NavLink to="/demande-reparation" className={activeLink}>Demande de réparation</NavLink>
                                <NavLink to="/constatation-visuelle" className={activeLink}>Constatation</NavLink>
                            </>
                        )}
                        
                        {/* Liens pour le validateur technique */}
                        {administrateur.role === 'validateur_technique' && (
                            <>
                                <NavLink to="/validateur" end className={activeLink}>Tableau de bord</NavLink>
                                <NavLink to="/suivi" className={activeLink}>Suivi des dossiers</NavLink>
                            </>
                        )}
                        
                        {/* Liens communs */}
                        <NavLink to="/aide" className={activeLink}>Aide</NavLink>
                    </div>
                )}

                {/* Section Droite */}
                <div className='flex items-center space-x-4'>
                    {administrateur ? (
                        <div className="relative" ref={profileMenuRef}>
                            <button
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-yellow-400 hover:bg-opacity-20 transition-all"
                            >
                                <UserCircle size={20} className="text-white" />
                                <span className="text-sm font-medium hidden md:block">Mon compte</span>
                                <ChevronDown 
                                    size={16} 
                                    className={`transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} 
                                />
                            </button>

                            {/* Menu déroulant */}
                            {showProfileMenu && (
                                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                                    {/* En-tête du menu avec infos utilisateur */}
                                    <div className="px-4 py-3 border-b border-gray-200">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                                <span className="text-white text-lg font-bold">
                                                    {administrateur.nom ? administrateur.nom.charAt(0).toUpperCase() : 'U'}
                                                </span>
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-semibold text-gray-900">
                                                    {administrateur.nom || 'Nom non défini'}
                                                </p>
                                                <p className="text-sm text-gray-500 flex items-center">
                                                    <Shield size={14} className="mr-1" />
                                                    {getRoleLabel(administrateur.role)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions du menu */}
                                    <div className="py-2">
                                        <NavLink
                                            to="/profil"
                                            onClick={() => setShowProfileMenu(false)}
                                            className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors"
                                        >
                                            <UserCircle size={20} className="text-gray-400" />
                                            <div>
                                                <p className="font-medium">Voir mon profil</p>
                                                <p className="text-sm text-gray-500">Gérer mes informations personnelles</p>
                                            </div>
                                        </NavLink>

                                        <div className="border-t border-gray-100 my-2"></div>

                                        <button
                                            onClick={() => {
                                                setShowProfileMenu(false);
                                                handleLogout();
                                            }}
                                            className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors"
                                        >
                                            <LogOut size={20} />
                                            <div className="text-left">
                                                <p className="font-medium">Se déconnecter</p>
                                                <p className="text-sm text-red-400">Quitter ma session</p>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center">
                            <NavLink to='/login' className={activeLink + " mx-2"}>Se connecter</NavLink>
                            <Link to='/register' className='mx-2 bg-yellow-500 px-3 py-1 rounded text-sm font-bold text-gray-900'>
                                S'inscrire
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Version Mobile */}
            {administrateur && (
                <div className="lg:hidden flex justify-around items-center mt-4 pt-4 border-t border-gray-700">
                    {/* Liens pour l'administrateur */}
                    {administrateur.role === 'administrateur' && (
                        <>
                            <NavLink to="/" end className={activeLink}>
                                <LayoutDashboard size={22} />
                            </NavLink>
                            <NavLink to="/recensement" className={activeLink}>
                                <ClipboardList size={22} />
                            </NavLink>
                            <NavLink to="/documents" className={activeLink}>
                                <FileText size={22} />
                            </NavLink>
                            <NavLink to="/suivi" className={activeLink}>
                                <FolderSearch size={22} />
                            </NavLink>
                        </>
                    )}
                    
                    {/* Liens pour le validateur technique */}
                    {administrateur.role === 'validateur_technique' && (
                        <>
                            <NavLink to="/validateur" end className={activeLink}>
                                <LayoutDashboard size={22} />
                            </NavLink>
                            <NavLink to="/suivi" className={activeLink}>
                                <FolderSearch size={22} />
                            </NavLink>
                        </>
                    )}
                    
                    {/* Liens communs */}
                    <NavLink to="/aide" className={activeLink}>
                        <HelpCircle size={22} />
                    </NavLink>
                    <NavLink to="/profil" className={activeLink}>
                        <UserCircle size={22} />
                    </NavLink>
                    <button onClick={handleLogout} className="p-2 text-red-400">
                        <LogOut size={22} />
                    </button>
                </div>
            )}
        </nav>
    );
}

export default Navbar;