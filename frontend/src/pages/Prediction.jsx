import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ArrowLeft, Sparkles, TrendingUp, Cpu } from 'lucide-react';

export default function Prediction({ data, onBack }) {
  if (!data) return <div className="container">No prediction data found.</div>;

  const {
    win_probability_team1,
    win_probability_team2,
    predicted_first_innings_score,
    toss_impact_insight,
    venue_insight,
    player_impacts,
    ai_narrative,
    request: form
  } = data;

  const chartData = [
    { name: form.team1, probability: win_probability_team1 },
    { name: form.team2, probability: win_probability_team2 }
  ];

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: '2rem' }}>
        <button className="btn" onClick={onBack}><ArrowLeft size={18} /> Back to Setup</button>
      </div>

      <div className="grid-2">
        {/* Main Win Probability */}
        <div className="card">
          <h2 className="card-title">MiroFish Win Probability</h2>
          <div style={{ height: '250px', marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                <XAxis type="number" hide domain={[0, 100]} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#c9d1d9', fontSize: 13}} width={120} />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#161b22', border: '1px solid #30363d', borderRadius: '8px' }}/>
                <Bar dataKey="probability" radius={[0, 8, 8, 0]} barSize={32}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#58a6ff' : '#f85149'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex justify-between items-center" style={{ marginTop: '1rem', padding: '0 1rem' }}>
            <div><span style={{ fontSize: '2rem', fontWeight: 800, color: '#58a6ff' }}>{win_probability_team1}%</span></div>
            <div><span style={{ fontSize: '2rem', fontWeight: 800, color: '#f85149' }}>{win_probability_team2}%</span></div>
          </div>
        </div>

        {/* AI Insight Box */}
        <div className="flex-col gap-4">
          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <h2 className="card-title"><Cpu size={20} color="#58a6ff"/> Agent Consensus Narrative</h2>
            <div className="ai-insight-box">
              <Sparkles className="ai-icon" />
              <p style={{ margin: 0, lineHeight: 1.6, color: '#e6edf3' }}>{ai_narrative}</p>
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="card">
              <div style={{color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem'}}>Predicted 1st Innings</div>
              <div style={{fontSize: '2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                {predicted_first_innings_score} <TrendingUp size={24} color="var(--success-color)"/>
              </div>
            </div>
            <div className="card" style={{ padding: '1rem' }}>
              <div style={{color: 'var(--text-muted)', fontSize: '0.9rem'}}>Toss Impact</div>
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.95rem' }}>{toss_impact_insight}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Players Impact Section */}
      <h2 style={{ marginTop: '3rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
         Key Agent Debates (Player Impact)
      </h2>
      <div className="grid-2">
        {player_impacts.map((player, idx) => (
          <div key={idx} className="card" style={{ borderLeft: idx === 0 ? '4px solid #58a6ff' : '4px solid #f85149' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1rem' }}>
              <strong style={{ fontSize: '1.2rem'}}>{player.name}</strong>
              <div className="badge badge-blue">Impact Score: {player.impact_score.toFixed(1)}</div>
            </div>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.95rem' }}>"{player.insight}"</p>
          </div>
        ))}
      </div>
      
      <div className="card animate-fade" style={{ marginTop: '2rem', animationDelay: '0.2s' }}>
        <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Venue Statistics ({form.venue})</h3>
        <p style={{ margin: 0, fontSize: '1rem' }}>{venue_insight}</p>
      </div>

    </div>
  );
}
