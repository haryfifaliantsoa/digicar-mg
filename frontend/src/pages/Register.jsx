import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Register = ({setAdmin}) => {
    const [form,setForm] = useState({
        nom_admin:"",
        email_admin:"",
        password_admin: "",
    })
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async(e)=>{
        e.preventDefault();
        try{
            const res = await axios.post("/api/auth/register",form

            );
            setAdmin(res.data.administrateur);
            navigate("/");
        }catch (err){
            setError("Inscription échoué");
        }
    }

    return (
    <div className='min-h-[80vh] flex items-center justify-center'>
        <form className="bg-white p-6 rounded shadow-md w-full max-w-lg" onSubmit={handleSubmit}>
            <h2 className='text-xl mb-4'>Inscription</h2>
            {error && <p className='text-red-500 mb-4'>{error}</p>}
            
            <input type="text" placeholder="Nom d'utilisateur" className="border p-2 w-full mb-3" required value={form.nom_admin} onChange={(e)=>setForm({...form, nom_admin: e.target.value})} />

            <input type="email" placeholder='Adresse e-mail' className="border p-2 w-full mb-3" required value={form.email_admin} onChange={(e)=>setForm({...form, email_admin: e.target.value})} />

            <input type="password" placeholder='Mot de passe' className="border p-2 w-full mb-3" required value={form.password_admin} onChange={(e)=>setForm({...form, password_admin: e.target.value})} />
            <button className="bg-blue-500 text-white p-2 w-full">S'inscrire</button>
        </form>
    </div>);  
};

export default Register;