// src/components/Footer.jsx
import React from 'react';

const Footer = ({ className = "" }) => {
  return (
    
    <footer className="bg-gradient-to-r from-[#3b5da6] to-[#522c9a] text-white py-6  ${className}">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm">©2025 DigiCar. Tous droits réservés</p>
      </div>
    </footer>
  );
};

export default Footer;