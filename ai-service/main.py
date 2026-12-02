from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from model.matcher import engine
from model.urgency import calculate_urgency_score

app = FastAPI(
    title="SmartSurplus AI Recommendation Engine",
    description="Intelligent AI Microservice for Surplus Food and Resource Redistribution Matching",
    version="1.0.0"
)

# Enable CORS for frontend and Node.js backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Location(BaseModel):
    lat: float = 12.9716
    lng: float = 77.5946
    address: Optional[str] = "City Center"

class SurplusResourceInput(BaseModel):
    id: Optional[str] = "res_temp"
    title: str = "Surplus Buffet Meals"
    category: str = "Cooked Meals"
    quantity: float = 50.0
    unit: str = "portions"
    expiry_hours: float = 4.0
    is_perishable: bool = True
    location: Location
    storage_needed: Optional[str] = "Room Temp"

class NGOCandidateInput(BaseModel):
    id: str
    name: str
    contact: Optional[str] = None
    location: Location
    accepted_categories: List[str] = ["Cooked Meals", "Bakery & Dairy", "Packaged Goods"]
    daily_demand_capacity: float = 100.0
    has_cold_storage: bool = True
    reliability_rating: float = 4.8
    verified: bool = True

class MatchRequest(BaseModel):
    resource: SurplusResourceInput
    candidates: List[NGOCandidateInput]

class UrgencyRequest(BaseModel):
    expiry_hours: float
    is_perishable: bool = True
    resource_category: str = "Cooked Meals"

@app.get("/")
def root():
    return {
        "service": "SmartSurplus AI Recommendation Service",
        "status": "online",
        "version": "1.0.0",
        "model_type": engine.model_type,
        "validation_metrics": engine.model_metrics,
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_type": engine.model_type,
        "engine_weights": engine.weights,
        "validation_metrics": engine.model_metrics,
    }

@app.post("/api/match/recommend")
def recommend_matches(payload: MatchRequest):
    try:
        resource_dict = payload.resource.model_dump()
        candidates_list = [c.model_dump() for c in payload.candidates]
        
        ranked_matches = engine.rank_recipients(resource_dict, candidates_list)
        return {
            "success": True,
            "resource_id": resource_dict.get("id"),
            "model_type": engine.model_type,
            "inference_ms": getattr(engine, "last_inference_ms", None),
            "total_candidates_evaluated": len(candidates_list),
            "top_match": ranked_matches[0] if ranked_matches else None,
            "recommendations": ranked_matches
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/match/urgency")
def evaluate_urgency(payload: UrgencyRequest):
    result = calculate_urgency_score(
        expiry_hours=payload.expiry_hours,
        is_perishable=payload.is_perishable,
        resource_category=payload.resource_category
    )
    return {"success": True, **result}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
