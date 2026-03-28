import { useState } from 'react';
import Home from './pages/Home';
import Prediction from './pages/Prediction';
import Live from './pages/Live';
import { Activity, LayoutDashboard, Radio } from 'lucide-react';
import './index.css';

function App() {
  const [currentView, setCurrentView] = useState('home');
  const [predictionData, setPredictionData] = useState(null);

  return (
    <>
      <nav>
        <div className="nav-brand">
          <Activity size={24} color="#58a6ff" />
          MiroFish IPL Predictor
        </div>
        <div className="nav-links">
          <button 
            className={currentView === 'home' || currentView === 'prediction' ? 'active' : ''} 
            onClick={() => setCurrentView('home')}
          >
            <div className="flex items-center gap-2"><LayoutDashboard size={18} /> Pre-Match</div>
          </button>
          <button 
            className={currentView === 'live' ? 'active' : ''} 
            onClick={() => setCurrentView('live')}
          >
            <div className="flex items-center gap-2"><Radio size={18} /> Live Match</div>
          </button>
        </div>
      </nav>

      <main className="container">
        {currentView === 'home' && (
          <Home onPredict={(data) => {
            setPredictionData(data);
            setCurrentView('prediction');
          }} />
        )}
        {currentView === 'prediction' && (
          <Prediction 
            data={predictionData} 
            onBack={() => setCurrentView('home')} 
          />
        )}
        {currentView === 'live' && (
          <Live />
        )}
      </main>
    </>
  );
}

export default App;
