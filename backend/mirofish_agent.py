import random
import time

class MirofishEngine:
    """
    Mock implementation of the MiroFish multi-agent simulation engine.
    In a real scenario, this would spawn thousands of autonomous AI agents 
    (each with specific traits representing players, pitch state, commentators)
    to debate and organically simulate the match outcome.
    """

    def __init__(self, use_llm=False):
        self.use_llm = use_llm
        self.agent_types = ["Aggressive Batsman", "Anchor", "Mystery Spinner", "Death Bowler", "Captain"]
        
        # State for the mock live score ticking feature
        self.live_state = {
            "current_score": 85,
            "overs_completed": 10.5,
            "wickets_fallen": 2,
            "target_score": 180,
            "batting_team": "SRH",
            "bowling_team": "RCB"
        }

    def simulate_match(self, team1, team2, venue, pitch_type, toss_winner, toss_decision) -> dict:
        """
        Simulate pre-match outcome based on multi-agent consensus.
        """
        # Mocking the simulation delay
        time.sleep(1)

        # Generate some mock probabilities
        base_t1_prob = random.uniform(40.0, 60.0)
        
        # Add slight biases based on inputs (just for mock realism)
        if pitch_type.lower() == "spin friendly" and "CSK" in team1.name:
            base_t1_prob += 15.0
        
        t1_prob = min(max(base_t1_prob, 5.0), 95.0)
        t2_prob = 100.0 - t1_prob

        # Mock AI generated narrative from the agent debate
        narratives = [
            f"The agents debated heavily, concluding {team1.name}'s aggressive top-order struggles in {pitch_type} conditions.",
            f"MiroFish consensus: {team2.name}'s spin attack will control the middle overs effectively at {venue}.",
            f"After 10,000 simulations, the decision is tight. {toss_winner} has a slight edge due to choosing to {toss_decision}."
        ]
        
        return {
            "win_probability_team1": round(t1_prob, 1),
            "win_probability_team2": round(t2_prob, 1),
            "predicted_first_innings_score": random.randint(150, 210),
            "ai_narrative": random.choice(narratives),
            "venue_insight": f"{venue} typically favors the team batting first with an average score of 165.",
            "toss_impact_insight": f"{toss_winner} choosing to {toss_decision} increased their win probability by 4%."
        }

    def simulate_live(self, current_score, overs, wickets, target, batting, bowling) -> dict:
        time.sleep(0.5)
        runs_req = target - current_score
        balls_left = 120 - (overs * 6)
        
        # Basic RRR logic for mock probability
        rrr = (runs_req / balls_left) * 6 if balls_left > 0 else 99
        bat_prob = 50.0
        
        if rrr > 10:
            bat_prob -= 20
        elif rrr < 7:
            bat_prob += 20
        
        if wickets > 5:
            bat_prob -= 15
            
        bat_prob = min(max(bat_prob, 1.0), 99.0)
        bowl_prob = 100.0 - bat_prob

        return {
            "win_probability_batting": round(bat_prob, 1),
            "win_probability_bowling": round(bowl_prob, 1),
            "momentum_insight": "Momentum shifted toward the bowling team after the 2 quick wickets.",
            "ai_narrative": "A multi-agent consensus indicates the required run rate is climbing too fast for the lower order."
        }
        
    def get_live_ticker(self) -> dict:
        """
        Smart Simulated Ticker: Increments runs, balls, and wickets realistically.
        """
        # Add 1 to 6 runs randomly per poll, occasionally a wicket
        add_runs = random.choice([0, 1, 1, 2, 4, 0, 6])
        self.live_state["current_score"] += add_runs
        
        # Increment ball (0.1 over)
        balls = round((self.live_state["overs_completed"] % 1) * 10)
        overs = int(self.live_state["overs_completed"])
        balls += 1
        if balls == 6:
            overs += 1
            balls = 0
            
        self.live_state["overs_completed"] = overs + (balls / 10.0)
        
        # Random wicket chance 5% per ball
        if random.random() < 0.05 and self.live_state["wickets_fallen"] < 10:
            self.live_state["wickets_fallen"] += 1
            
        # Stop at 20 overs
        if self.live_state["overs_completed"] >= 20.0:
            self.live_state["overs_completed"] = 20.0
            
        # If score exceeds target, stop
        if self.live_state["current_score"] > self.live_state["target_score"]:
            self.live_state["current_score"] -= add_runs # undo to stay winning exactly
            
        return self.live_state

mirofish_engine = MirofishEngine()
