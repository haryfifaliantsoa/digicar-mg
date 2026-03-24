// src/pages/SuccessLogin.jsx
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

const SuccessLogin = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
                <div className="flex justify-center mb-6">
                    <div className="bg-green-100 p-3 rounded-full">
                        <CheckCircle className="h-12 w-12 text-green-600" />
                    </div>
                </div>
                <h1 className="text-2xl font-bold text-gray-800 mb-4">
                    Connexion réussie !
                </h1>
                <p className="text-gray-600 mb-8">
                    Vous êtes maintenant connecté à votre espace d'administration.
                </p>
                <button
                    onClick={() => navigate('/')}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition duration-200"
                >
                    Continuer vers le tableau de bord
                </button>
            </div>
        </div>
    );
};

export default SuccessLogin;