from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class TeamConfig(BaseModel):
    name: str
    playing_xi: List[str]

class PredictionRequest(BaseModel):
    team1: TeamConfig
    team2: TeamConfig
    venue: str
    pitch_type: str
    toss_winner: str
    toss_decision: str
    weather: str

class PlayerImpact(BaseModel):
    name: str
    impact_score: float # e.g. 8.5
    insight: str # e.g. increases win probability

class PredictionResponse(BaseModel):
    win_probability_team1: float
    win_probability_team2: float
    predicted_first_innings_score: int
    toss_impact_insight: str
    venue_insight: str
    player_impacts: List[PlayerImpact]
    ai_narrative: str
    
class LivePredictionRequest(BaseModel):
    current_score: int
    overs_completed: float
    wickets_fallen: int
    target_score: int
    batting_team: str
    bowling_team: str
    current_run_rate: float
    required_run_rate: float

class LivePredictionResponse(BaseModel):
    win_probability_batting: float
    win_probability_bowling: float
    momentum_insight: str
    ai_narrative: str
