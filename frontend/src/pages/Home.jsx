import { useState, useEffect } from 'react';
import { Bot, Sword } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function Home({ onPredict }) {
  const [teams, setTeams] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    team1: '',
    team2: '',
    venue: '',
    pitch_type: 'Batting Friendly',
    toss_winner: '',
    toss_decision: 'bat',
    weather: 'Clear'
  });

  useEffect(() => {
    // Fetch mock teams and venues from backend
    fetch(`${API_BASE}/teams`)
      .then(res => res.json())
      .then(data => setTeams(data))
      .catch(err => console.error("Error fetching teams", err));

    fetch(`${API_BASE}/venues`)
      .then(res => res.json())
      .then(data => setVenues(data))
      .catch(err => console.error("Error fetching venues", err));
  }, []);

  const handleChange = (e) => {
    setForm({...form, [e.target.name]: e.target.value});
  };

  const handleLoadTonight = async () => {
    try {
      const res = await fetch(`${API_BASE}/today_match`);
      const data = await res.json();
      setForm(prev => ({ ...prev, ...data }));
    } catch (err) {
      console.error("Failed to load today's match", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/predict_match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          team1: { name: form.team1, playing_xi: [] },
          team2: { name: form.team2, playing_xi: [] },
          venue: form.venue,
          pitch_type: form.pitch_type,
          toss_winner: form.toss_winner,
          toss_decision: form.toss_decision,
          weather: form.weather
        })
      });
      if (!response.ok) throw new Error('Failed to fetch prediction');
      const data = await response.json();
      onPredict({...data, request: form});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade">
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', gap: '1rem' }}>
          <div>
            <h2 className="card-title" style={{ marginBottom: '0.5rem' }}><Sword size={24} /> Configure Match Scenario</h2>
            <p style={{ color: "var(--text-muted)", margin: 0 }}>
              Set the parameters for the upcoming match. Our MiroFish AI engine will spawn thousands of agents to debate and simulate the outcome based on these conditions.
            </p>
          </div>
          <button className="btn" style={{ borderColor: 'var(--accent-color)', color: 'var(--accent-color)', whiteSpace: 'nowrap' }} onClick={handleLoadTonight} type="button">
            ⚡ Load Tonight's Match
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label>Team 1 (Batting First typically)</label>
              <select name="team1" onChange={handleChange} required value={form.team1}>
                <option value="">Select Team</option>
                {teams.map(t => <option key={t.short_name} value={t.name}>{t.name}</option>)}
              </select>
            </div>
            
            <div className="form-group">
              <label>Team 2</label>
              <select name="team2" onChange={handleChange} required value={form.team2}>
                <option value="">Select Team</option>
                {teams.map(t => <option key={t.short_name} value={t.name}>{t.name}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Venue</label>
              <select name="venue" onChange={handleChange} required value={form.venue}>
                <option value="">Select Venue</option>
                {venues.map(v => <option key={v.name} value={v.name}>{v.name} ({v.city})</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Pitch Type Target Behavior</label>
              <select name="pitch_type" onChange={handleChange} value={form.pitch_type}>
                <option value="Batting Friendly">Batting Friendly</option>
                <option value="Spin Friendly">Spin Friendly</option>
                <option value="Pace Friendly">Pace Friendly</option>
              </select>
            </div>

            <div className="form-group">
              <label>Toss Winner</label>
              <select name="toss_winner" onChange={handleChange} required value={form.toss_winner}>
                 <option value="">Who won toss?</option>
                 {form.team1 && <option value={form.team1}>{form.team1}</option>}
                 {form.team2 && <option value={form.team2}>{form.team2}</option>}
              </select>
            </div>

            <div className="form-group">
              <label>Toss Decision</label>
              <select name="toss_decision" onChange={handleChange} value={form.toss_decision}>
                <option value="bat">Bat First</option>
                <option value="bowl">Bowl First</option>
              </select>
            </div>
          </div>

          {error && <div className="badge badge-red" style={{ marginTop: '1rem', display: 'inline-block' }}>{error}</div>}

          <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center' }}>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}>
              <Bot size={22} className={loading ? 'animate-bounce' : ''} /> 
              {loading ? 'Agents Debating Outcome...' : 'Execute MiroFish Simulation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
