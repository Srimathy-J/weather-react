// src/components/WeatherApp.js

import React, { useState } from 'react';

// 🛑 API_KEY is now included in the provided code, but it's kept as a constant.
const API_KEY = '755b4742d2884da6aa9fd645c254199b';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Helper to convert Kelvin (K) to Celsius (°C)
const kelvinToCelsius = (k) => (k - 273.15).toFixed(1);

// Helper to get a weather emoji
const getWeatherIcon = (weather) => {
    switch (weather) {
        case 'Clear':
            return '☀️';
        case 'Clouds':
            return '☁️';
        case 'Rain':
            return '🌧️';
        case 'Snow':
            return '❄️';
        case 'Drizzle':
            return '☔';
        case 'Thunderstorm':
            return '⛈️';
        default:
            return '❓';
    }
};

// Function for fetching live data from OpenWeatherMap API
const fetchWeather = async (city) => {
    if (!city || city.trim() === '') return null;

    const url = `${BASE_URL}?q=${city}&appid=${API_KEY}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod !== 200) {
            throw new Error(data.message || 'City not found or API error.');
        }

        return {
            id: Date.now(),
            city: data.name,
            weather: data.weather[0].main,
            temp: data.main.temp,
            description: data.weather[0].description,
            humidity: data.main.humidity,
            windSpeed: data.wind.speed.toFixed(1)
        };

    } catch (error) {
        console.error("Error fetching weather data:", error);
        throw error;
    }
};


// 🌟 NEW/UPDATED COMPONENT: Renders a single result with its own close button
const WeatherCard = ({ data, onRemove }) => {
    const [isClosing, setIsClosing] = useState(false);

    const handleClose = () => {
        // Trigger fade-out animation
        setIsClosing(true);
        // Remove card from history after animation finishes
        setTimeout(() => {
            onRemove(data.id);
        }, 500); // Matches the duration-500 class below
    };

    return (
        <div
            // Dynamic classes for the fade-out effect when closing
            className={`
                p-6 rounded-lg bg-gray-700 border-l-4 border-cyan-500 mb-4 transition-all duration-500 ease-in-out relative
                ${isClosing ? 'opacity-0 transform -translate-x-full' : 'opacity-100'}
            `}
        >
            <div className="flex justify-between items-start mb-2">
                <h2 className="text-2xl font-bold text-cyan-400 flex items-center space-x-2">
                    <span>{getWeatherIcon(data.weather)}</span>
                    <span>{data.city}</span>
                </h2>

                {/* 🌟 INDIVIDUAL CLOSE BUTTON */}
                <button
                    onClick={handleClose}
                    className="p-1.5 rounded-full bg-red-600 text-white leading-none text-sm font-bold shadow-md hover:bg-red-500 active:bg-red-700 transition duration-300 transform hover:scale-110"
                    aria-label={`Close weather for ${data.city}`}
                >
                    &times;
                </button>
            </div>


            <div className="space-y-3 text-base">
                <p className="text-white">
                    Weather: <span className="font-medium text-green-300 capitalize">{data.description}</span>
                </p>
                <p className="text-white">
                    Temperature: <span className="font-medium text-orange-300">
                        {kelvinToCelsius(data.temp)}°C
                    </span>
                </p>
                <p className="text-white">
                    Humidity: <span className="font-medium text-purple-300">{data.humidity}%</span>
                </p>
                <p className="text-white">
                    Wind: <span className="font-medium text-yellow-300">{data.windSpeed} m/s</span>
                </p>
            </div>
        </div>
    );
}


function WeatherApp() {
    const [city, setCity] = useState('');
    const [weatherHistory, setWeatherHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleGetReport = async () => {
        if (!city) return;
        setLoading(true);
        setError(null);

        try {
            const data = await fetchWeather(city);

            if (data) {
                setWeatherHistory([data, ...weatherHistory]);
                setCity('');
            }
        } catch (err) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setLoading(false);
        }
    };

    // 🌟 NEW FUNCTION: Removes a single card by its ID
    const handleRemoveCard = (idToRemove) => {
        setWeatherHistory(prevHistory =>
            prevHistory.filter(card => card.id !== idToRemove)
        );
    };

    // Main Close All button (optional, but useful when many cards are present)
    const handleCloseAllReports = () => {
        setWeatherHistory([]);
        setCity('');
        setError(null);
    };


    return (
        <div className="min-h-screen bg-gray-900 flex justify-center items-center p-4">

            <div className="w-full max-w-lg bg-gray-800 bg-opacity-90 shadow-2xl rounded-xl p-8 transform transition duration-500 hover:shadow-cyan-500/50">

                {/* Header */}
                <h1 className="text-2xl font-bold text-white mb-4 border-b-2 border-cyan-400 pb-2">
                    WEATHER REPORT🌍
                </h1>

                {/* Input and Search Button Container */}
                <div className="flex space-x-4 mb-8">
                    <input
                        type="text"
                        placeholder="Search city for a weather report..."
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="flex-grow p-3 rounded-lg border-2 border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition duration-200"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleGetReport();
                        }}
                    />

                    <button
                        onClick={handleGetReport}
                        disabled={loading || !city.trim()}
                        className="px-6 py-3 rounded-lg bg-cyan-600 text-white font-semibold shadow-md hover:bg-cyan-500 active:bg-cyan-700 transition duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {loading ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            'Search'
                        )}
                    </button>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="p-4 rounded-lg bg-red-800 text-white text-center font-semibold mb-6">
                        **Error:** {error}
                    </div>
                )}

                {/* --- Weather Results History Container --- */}
                {weatherHistory.length > 0 && (
                    <div className="mb-6">
                        {weatherHistory.map((data) => (
                            // Pass the remove handler function to each card
                            <WeatherCard key={data.id} data={data} onRemove={handleRemoveCard} />
                        ))}
                    </div>
                )}

                {/* Main Close All Button */}
                {weatherHistory.length > 1 && (
                    <div className="flex justify-center mt-6">
                        <button
                            onClick={handleCloseAllReports}
                            className="w-full sm:w-auto px-8 py-2 rounded-lg bg-red-800 text-white font-semibold shadow-md hover:bg-red-700 active:bg-red-900 transition duration-300 transform hover:scale-105"
                        >
                            Close ALL ({weatherHistory.length}) Results
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}

export default WeatherApp;