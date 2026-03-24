import { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Recensement from "./pages/Recensement";
import DemandeReparation from "./pages/DemandeReparation"; // Ajout de l'import
import Profil from "./pages/Profil";
import axios from "axios";
import NotFound from "./components/NotFound";
import SuccessLogin from './pages/SuccessLogin';
import QuitusDashboard from "./pages/pvquitus";
import ListeQuitus from "./pages/ListeQuitus";
import ConstatationVisuelle from "./pages/ConstatationVisuelle";
import ConstatationView from "./pages/ConstatationView";
import SuiviDossiers from "./pages/SuiviDossiers";
import ValidateurDashboard from "./pages/ValidateurDashboard";
import Aide from "./pages/Aide";

axios.defaults.withCredentials = true;

function App() {
  const [administrateur, setAdmin] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const res = await axios.get("/api/auth/me")
        setAdmin(res.data);
      } catch (err) {
        console.log('Non authentifié, redirection vers login prévue');
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    }
    fetchAdmin();
  }, []);

  if (loading) {
    return <div>Chargement...</div>;
  }

  return (
    <Router>
      {administrateur && <Navbar administrateur={administrateur} setAdmin={setAdmin} />}

      <Routes>
        <Route
          path="/"
          element={
            administrateur ? 
              (administrateur.role === 'validateur_technique' ? 
                <SuiviDossiers /> : 
                <Home administrateur={administrateur} setAdmin={setAdmin} error={error} />
              ) : 
              <Navigate to="/login" replace />
          }
        />

        <Route
          path="/validateur"
          element={
            administrateur && administrateur.role === 'validateur_technique' ? 
              <SuiviDossiers /> : 
              <Navigate to="/" replace />
          }
        />

        <Route
          path="/recensement"
          element={
            administrateur && administrateur.role === 'administrateur' ? 
              <Recensement /> : 
              <Navigate to="/" replace />
          }
        />

        <Route
          path="/documents"
          element={
            administrateur && administrateur.role === 'administrateur' ? 
              <QuitusDashboard /> : 
              <Navigate to="/" replace />
          }
        />

        <Route path="/suivi" element={
          administrateur ? <SuiviDossiers /> : <Navigate to="/" />
        } />

        <Route
          path="/demande-reparation"
          element={
            administrateur && administrateur.role === 'administrateur' ? 
              <DemandeReparation /> : 
              <Navigate to="/" replace />
          }
        />

        <Route
          path="/constatation-visuelle"
          element={
            administrateur && administrateur.role === 'administrateur' ? 
              <ConstatationVisuelle /> : 
              <Navigate to="/" replace />
          }
        />
        <Route
          path="/constatation-view/:vin"
          element={
            administrateur && administrateur.role === 'administrateur' ? 
              <ConstatationView /> : 
              <Navigate to="/" replace />
          }
        />
        <Route
          path="/liste-quitus"
          element={
            administrateur && administrateur.role === 'administrateur' ? 
              <ListeQuitus /> : 
              <Navigate to="/" replace />
          }
        />

        <Route path="/success-login" element={
          administrateur ? <SuccessLogin /> : <Navigate to="/login" replace />
        } />

        <Route path="/login" element={
          administrateur ? <Navigate to="/" replace /> : <Login setAdmin={setAdmin} />
        } />
        <Route path="/register" element={administrateur ? <Navigate to="/" /> : <Register setAdmin={setAdmin} />} />
        
        <Route path="/aide" element={
          administrateur ? <Aide /> : <Navigate to="/login" replace />
        } />
        
        <Route path="/profil" element={
          administrateur ? <Profil administrateur={administrateur} setAdmin={setAdmin} /> : <Navigate to="/login" replace />
        } />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;