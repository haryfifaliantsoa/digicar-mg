import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = ({ setAdmin }) => {
    const [form, setForm] = useState({
        email_admin: "",
        password_admin: "",
        selectedRole: "administrateur",
    });
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false); // Pour l'icône de l'œil
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(""); // Réinitialise l'erreur au début
        try {
            const res = await axios.post("/api/auth/login", form);
            setAdmin(res.data.administrateur);
            navigate("/success-login", { 
            state: { fromLogin: true } 
        });
        } catch (err) {
            setError("Email ou mot de passe incorrect"); 
        }
    };

    return (
        <div className="flex min-h-[100vh] font-sans bg-white">
            
            {/* SECTION GAUCHE : Visuel DigiCar */}
            <div className="hidden lg:flex lg:w-7/12 relative bg-[#3b5998] text-white p-12 flex-col justify-between overflow-hidden">
                {/* Image de fond avec overlay (Remplacez l'URL par votre image réelle) */}
                <div 
                    className="absolute inset-0 z-0 opacity-40 bg-cover bg-center"
                    style={{ backgroundImage: "url('../../image/ChatGPT Image 5 août 2025, 11_22_31.png')" }} 
                />
                
                <div className="relative z-10 mt-20">
                    <h1 className="text-7xl font-bold mb-6 tracking-tight">
                        Digi<span className="text-yellow-400">Car</span>
                    </h1>
                    <p className="text-2xl leading-relaxed max-w-lg font-light">
                        Votre plateforme pour mieux gérer le circuit des dossiers des véhicules administratifs dans la région Haute Matsiatra
                    </p>
                </div>

                <div className="relative z-10 text-sm opacity-80">
                    2025 DigiCar. Tout droit réservé
                </div>
            </div>

            {/* SECTION DROITE : Formulaire */}
            <div className="w-full lg:w-5/12 flex items-center justify-center p-8">
                <div className="w-full max-w-md">


                    {/* Logo visible uniquement sur mobile */}
                    <div className="lg:hidden bg-white shadow-md rounded-lg p-4 flex justify-center mb-8">
                        <div className="text-center">
                            <h1 className="text-4xl font-bold text-[#3b5998]">
                                Digi<span className="text-yellow-500">Car</span>
                            </h1>
                            <p className="text-gray-500 text-sm mt-2">Espace Administrateur</p>
                        </div>
                    </div>


                    <h2 className="hidden lg:block text-4xl font-bold text-center mb-8 text-gray-900">
                        Espace de Connexion
                    </h2>

                    {/* Sélecteur de rôle */}
                    <div className="mb-8">
                        <label className="block text-gray-600 mb-3 text-sm font-medium">
                            Sélectionnez votre rôle
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => setForm({ ...form, selectedRole: 'administrateur' })}
                                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                                    form.selectedRole === 'administrateur'
                                        ? 'border-[#3b5998] bg-[#3b5998] text-white'
                                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <div className="flex flex-col items-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                    <span className="font-semibold">Administrateur</span>
                                    <span className="text-xs opacity-75 mt-1">Gestion complète</span>
                                </div>
                            </button>
                            
                            <button
                                type="button"
                                onClick={() => setForm({ ...form, selectedRole: 'validateur_technique' })}
                                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                                    form.selectedRole === 'validateur_technique'
                                        ? 'border-[#3b5998] bg-[#3b5998] text-white'
                                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <div className="flex flex-col items-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                    </svg>
                                    <span className="font-semibold">Validateur Tech</span>
                                    <span className="text-xs opacity-75 mt-1">Audit & Contrôle</span>
                                </div>
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
                                <p className="text-red-700 text-sm">{error}</p>
                            </div>
                        )}

                        {/* Champ Email */}
                        <div>
                            <label className="block text-gray-600 mb-2 text-sm font-medium">
                                Nom d'utilisateur ou Adresse e-mail
                            </label>
                            <input
                                type="email"
                                required
                                value={form.email_admin}
                                onChange={(e) => setForm({ ...form, email_admin: e.target.value })}
                                className="w-full p-4 bg-gray-100 rounded-xl border-transparent focus:border-gray-300 focus:bg-white focus:ring-0 transition-all duration-200"
                                placeholder="votrenom@gmail.com"
                            />
                        </div>

                        {/* Champ Mot de passe */}
                        <div className="relative">
                            <label className="block text-gray-600 mb-2 text-sm font-medium">
                                Mot de passe
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={form.password_admin}
                                    onChange={(e) => setForm({ ...form, password_admin: e.target.value })}
                                    className="w-full p-4 bg-gray-100 rounded-xl border-transparent focus:border-gray-300 focus:bg-white focus:ring-0 transition-all duration-200 pr-12"
                                    placeholder="Mot de passe"
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                                >
                                    {/* Icône Œil SVG */}
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.644C3.399 8.049 8.062 4.5 12 4.5s8.601 3.549 9.964 7.178c.07.207.07.431 0 .639C20.601 15.951 15.938 19.5 12 19.5c-3.938 0-8.601-3.549-9.964-7.178z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Bouton de connexion */}
                        <button
                            type="submit"
                            className="w-full py-4 bg-[#3b5998] cursor-pointer hover:bg-blue-800 text-white font-bold rounded-xl shadow-lg transform transition active:scale-[0.98]"
                        >
                            Se connecter
                        </button>

                        {/* Lien mot de passe oublié */}
                        <div className="text-center mt-8">
                            <p className="text-gray-500 text-sm">
                                Mot de passe oublié ? <a href="#" className="font-bold text-gray-900 hover:underline">Cliquez ici</a>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;