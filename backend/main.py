from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uvicorn
import random

import models, schemas
from database import engine, Base, get_db
from mirofish_agent import mirofish_engine

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="IPL AI Match Predictor")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the IPL AI Match Predictor (Powered by MiroFish Agents)"}

@app.post("/predict_match", response_model=schemas.PredictionResponse)
def predict_match(request: schemas.PredictionRequest):
    """
    Spawns MiroFish AI agents to calculate pre-match probabilities, generate insights, 
    and identify player impacts based on given match parameters.
    """
    # 1. Simulate using MiroFish agent swarm
    simulation_result = mirofish_engine.simulate_match(
        team1=request.team1,
        team2=request.team2,
        venue=request.venue,
        pitch_type=request.pitch_type,
        toss_winner=request.toss_winner,
        toss_decision=request.toss_decision
    )
    
    # 2. Add mock player impact stats extracted from simulation (if we had real LLM)
    impacts = [
        schemas.PlayerImpact(
            name=request.team1.playing_xi[0] if request.team1.playing_xi else "Player 1",
            impact_score=random.uniform(7.0, 9.9),
            insight=f"Agent consensus: Aggressive starts increase win prob by 6% in {request.venue}."
        ),
        schemas.PlayerImpact(
            name=request.team2.playing_xi[-1] if request.team2.playing_xi else "Player 11",
            impact_score=random.uniform(4.0, 8.5),
            insight=f"Expected to control the death overs with a 23% wicket prob."
        )
    ]

    return schemas.PredictionResponse(
        win_probability_team1=simulation_result["win_probability_team1"],
        win_probability_team2=simulation_result["win_probability_team2"],
        predicted_first_innings_score=simulation_result["predicted_first_innings_score"],
        toss_impact_insight=simulation_result["toss_impact_insight"],
        venue_insight=simulation_result["venue_insight"],
        player_impacts=impacts,
        ai_narrative=simulation_result["ai_narrative"]
    )

@app.post("/live_prediction", response_model=schemas.LivePredictionResponse)
def live_prediction(request: schemas.LivePredictionRequest):
    """Real-time match simulation via MiroFish agents"""
    res = mirofish_engine.simulate_live(
        request.current_score,
        request.overs_completed,
        request.wickets_fallen,
        request.target_score,
        request.batting_team,
        request.bowling_team
    )
    return schemas.LivePredictionResponse(
        win_probability_batting=res["win_probability_batting"],
        win_probability_bowling=res["win_probability_bowling"],
        momentum_insight=res["momentum_insight"],
        ai_narrative=res["ai_narrative"]
    )

@app.get("/teams")
def get_teams(db: Session = Depends(get_db)):
    # Mocking for now, returns typical IPL teams
    return [
        {"name": "Chennai Super Kings", "short_name": "CSK"},
        {"name": "Mumbai Indians", "short_name": "MI"},
        {"name": "Royal Challengers Bangalore", "short_name": "RCB"},
        {"name": "Kolkata Knight Riders", "short_name": "KKR"},
        {"name": "Delhi Capitals", "short_name": "DC"},
        {"name": "Sunrisers Hyderabad", "short_name": "SRH"},
        {"name": "Rajasthan Royals", "short_name": "RR"},
        {"name": "Punjab Kings", "short_name": "PBKS"},
        {"name": "Gujarat Titans", "short_name": "GT"},
        {"name": "Lucknow Super Giants", "short_name": "LSG"}
    ]

@app.get("/venues")
def get_venues(db: Session = Depends(get_db)):
    return [
        {"name": "M. Chinnaswamy Stadium", "city": "Bangalore", "pitch_type": "Batting Friendly"},
        {"name": "Wankhede Stadium", "city": "Mumbai", "pitch_type": "Batting Friendly"},
        {"name": "M.A. Chidambaram Stadium", "city": "Chennai", "pitch_type": "Spin Friendly"},
        {"name": "Eden Gardens", "city": "Kolkata", "pitch_type": "Pace Friendly"},
        {"name": "Rajiv Gandhi International Stadium", "city": "Hyderabad", "pitch_type": "Batting Friendly"},
        {"name": "Arun Jaitley Stadium", "city": "Delhi", "pitch_type": "Spin Friendly"},
        {"name": "Sawai Mansingh Stadium", "city": "Jaipur", "pitch_type": "Spin Friendly"},
        {"name": "PCA Stadium", "city": "Mohali", "pitch_type": "Pace Friendly"},
        {"name": "Narendra Modi Stadium", "city": "Ahmedabad", "pitch_type": "Batting Friendly"},
        {"name": "Ekana Cricket Stadium", "city": "Lucknow", "pitch_type": "Spin Friendly"}
    ]

@app.get("/today_match")
def get_today_match():
    """
    Returns the live/upcoming match parameters for 'today'.
    Defaults to SRH vs RCB for tonight as a live fixture.
    """
    return {
        "team1": "Royal Challengers Bangalore",
        "team2": "Sunrisers Hyderabad",
        "venue": "M. Chinnaswamy Stadium",
        "pitch_type": "Batting Friendly"
    }

@app.get("/current_score")
def get_current_score():
    """
    Returns an automatically incrementing mock score representing a live match.
    """
    return mirofish_engine.get_live_ticker()

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
