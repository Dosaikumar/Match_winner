import { useState, useEffect, useRef } from 'react';
import { Radio, RefreshCw, Zap, Play, Square } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function Live() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [autoMode, setAutoMode] = useState(false);
  const intervalRef = useRef(null);
  
  const [form, setForm] = useState({
    current_score: 85,
    overs_completed: 10.5,
    wickets_fallen: 2,
    target_score: 180,
    batting_team: 'SRH',
    bowling_team: 'RCB'
  });

  const handleChange = (e) => {
    setForm({...form, [e.target.name]: e.target.type === 'number' ? Number(e.target.value) : e.target.value});
  };

  const currentRunRate = form.overs_completed > 0 ? (form.current_score / form.overs_completed).toFixed(2) : 0;
  const oversLeft = 20 - form.overs_completed;
  const runsNeeded = form.target_score - form.current_score;
  const requiredRunRate = oversLeft > 0 ? (runsNeeded / oversLeft).toFixed(2) : 0;

  const fetchPrediction = async (currentFormData) => {
    setLoading(true);
    try {
      const crr = currentFormData.overs_completed > 0 ? (currentFormData.current_score / currentFormData.overs_completed).toFixed(2) : 0;
      const oL = 20 - currentFormData.overs_completed;
      const rN = currentFormData.target_score - currentFormData.current_score;
      const rrr = oL > 0 ? (rN / oL).toFixed(2) : 0;

      const response = await fetch(`${API_BASE}/live_prediction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...currentFormData,
          current_run_rate: parseFloat(crr),
          required_run_rate: parseFloat(rrr)
        })
      });
      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLiveScoreAndPredict = async () => {
    try {
      const res = await fetch(`${API_BASE}/current_score`);
      const liveScoreData = await res.json();
      setForm(liveScoreData);
      await fetchPrediction(liveScoreData);
    } catch (error) {
      console.error("Failed to fetch mock live score", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    fetchPrediction(form);
  };

  // Setup auto-polling interval
  useEffect(() => {
    if (autoMode) {
      fetchLiveScoreAndPredict(); // Do one immediately
      intervalRef.current = setInterval(() => {
        fetchLiveScoreAndPredict();
      }, 5000); // 5 second polling interval
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoMode]);

  return (
    <div className="animate-fade" style={{ display: 'grid', gridTemplateColumns: 'minmax(400px, 1fr) 2fr', gap: '2rem' }}>
      
      {/* Live Input Form */}
      <div className="card">
        <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
          <h2 className="card-title" style={{ margin: 0 }}><Radio size={20} color="#f85149" /> Live Conditions</h2>
          
          {/* Auto Track Toggle */}
          <button 
            type="button" 
            onClick={() => setAutoMode(!autoMode)}
            className={`btn ${autoMode ? 'badge-red' : 'badge-green'}`}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          >
            {autoMode ? <Square size={14} /> : <Play size={14} />} 
            {autoMode ? 'Stop Auto-Track' : 'Start Auto-Track'}
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-2" style={{ gridTemplateColumns: '1fr' }}>
            <div className="form-group flex" style={{ flexDirection: 'row', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label>Batting Team</label>
                <input name="batting_team" value={form.batting_team} onChange={handleChange} required disabled={autoMode}/>
              </div>
              <div style={{ flex: 1 }}>
                <label>Bowling Team</label>
                <input name="bowling_team" value={form.bowling_team} onChange={handleChange} required disabled={autoMode} />
              </div>
            </div>

            <div className="form-group flex" style={{ flexDirection: 'row', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label>Current Score</label>
                <input type="number" name="current_score" value={form.current_score} onChange={handleChange} required disabled={autoMode} />
              </div>
              <div style={{ flex: 1 }}>
                <label>Wickets Down</label>
                <input type="number" name="wickets_fallen" max={10} min={0} value={form.wickets_fallen} onChange={handleChange} required disabled={autoMode} />
              </div>
            </div>

            <div className="form-group flex" style={{ flexDirection: 'row', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label>Overs</label>
                <input type="number" step="0.1" max={20} name="overs_completed" value={form.overs_completed} onChange={handleChange} required disabled={autoMode} />
              </div>
              <div style={{ flex: 1 }}>
                <label>Target</label>
                <input type="number" name="target_score" value={form.target_score} onChange={handleChange} required disabled={autoMode} />
              </div>
            </div>
          </div>

          <div className="badge badge-green" style={{ margin: '1rem 0', display: 'flex', justifyContent: 'space-between' }}>
            <span>CRR: {currentRunRate}</span>
            <span>RRR: {requiredRunRate}</span>
          </div>

          <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading || autoMode}>
            <RefreshCw size={18} className={loading && !autoMode ? 'animate-spin' : ''} /> 
            {autoMode ? 'Auto-Polling Live Mode Active...' : 'Manual Predict'}
          </button>
        </form>
      </div>

      {/* Output Panel */}
      <div>
        <h2 className="card-title" style={{ marginBottom: '1rem', color: '#e6edf3' }}>
          Real-Time Match Momentum
        </h2>
        
        {!data ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
             Waiting for live update trigger...
          </div>
        ) : (
          <div className="animate-fade flex-col gap-4">
            
            {/* Momentum Shift UI (Progress Bar) */}
            <div className="card">
               <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-muted)' }}>MiroFish Dynamic Probability</h3>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', marginBottom: '0.5rem', fontWeight: 600 }}>
                  <span style={{ color: '#58a6ff' }}>{form.batting_team} ({data.win_probability_batting}%)</span>
                  <span style={{ color: '#f85149' }}>{form.bowling_team} ({data.win_probability_bowling}%)</span>
               </div>
               
               <div className="progress-container" style={{ height: '16px' }}>
                  <div className="progress-fill-1" style={{ width: `${data.win_probability_batting}%` }}></div>
                  <div className="progress-fill-2" style={{ width: `${data.win_probability_bowling}%`, background: '#f85149' }}></div>
               </div>
            </div>

            {/* AI Narrative Context */}
            <div className="ai-insight-box">
              <Zap className="ai-icon" />
              <div>
                <strong style={{ display: 'block', fontSize: '1.2rem', marginBottom: '0.5rem', fontStyle: 'normal' }}>Current Phase Analysis</strong>
                {data.momentum_insight}
                <br /><br />
                <span style={{ color: '#8b949e', fontSize: '0.9rem' }}>Agent Consensus: {data.ai_narrative}</span>
              </div>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
