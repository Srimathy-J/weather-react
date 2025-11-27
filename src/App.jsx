// src/App.js

import React from 'react';
import WeatherApp from './components/WeatherApp'; // Adjust path if needed
import './index.css'; // Make sure your CSS file is imported

function App() {
  return (
    <div className="App">
      {/* The WeatherApp component will now take up the screen */}
      <WeatherApp />
    </div>
  );
}

export default App;