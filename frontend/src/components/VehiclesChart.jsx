// src/components/VehiclesChart.jsx
import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

// Enregistrer les composants nécessaires
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const VehiclesChart = () => {
    const [chartData, setChartData] = useState({
        labels: [],
        datasets: [
            {
                label: 'Véhicules recensés',
                data: [],
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.5)',
                tension: 0.3,
                fill: true,
            }
        ]
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/vehicules');
                const vehicles = response.data;

                // Grouper les véhicules par année
                const vehiclesByYear = vehicles.reduce((acc, vehicle) => {
                    if (vehicle.date_recensement) {
                        const year = new Date(vehicle.date_recensement).getFullYear();
                        acc[year] = (acc[year] || 0) + 1;
                    }
                    return acc;
                }, {});

                // Trier les années par ordre croissant
                const sortedYears = Object.keys(vehiclesByYear).sort();

                // Préparer les données pour le graphique
                setChartData({
                    labels: sortedYears,
                    datasets: [{
                        ...chartData.datasets[0],
                        data: sortedYears.map(year => vehiclesByYear[year])
                    }]
                });
            } catch (error) {
                console.error('Erreur lors de la récupération des données:', error);
            }
        };

        fetchData();
    }, []);

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Évolution des véhicules recensés par année',
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Nombre de véhicules'
                }
            },
            x: {
                title: {
                    display: true,
                    text: 'Année'
                }
            }
        }
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow-md">
            <Line
                data={chartData}
                options={{
                    ...options,
                    responsive: true,
                    maintainAspectRatio: false, // Important pour contrôler la hauteur
                }}
                height={300} // Hauteur en pixels
            />
        </div>
    );
};

export default VehiclesChart;