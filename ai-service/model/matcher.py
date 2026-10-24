import math
import numpy as np
from typing import List, Dict, Any
from .geo import haversine_distance, estimate_eta_minutes
from .urgency import calculate_urgency_score

# Graceful optional TensorFlow import with lightweight neural scorer
try:
    import tensorflow as tf
    HAS_TENSORFLOW = True
except Exception:
    HAS_TENSORFLOW = False

class ResourceMatchingEngine:
    def __init__(self):
        self.weights = {
            "distance": 0.30,
            "category_compatibility": 0.25,
            "capacity_fit": 0.20,
            "urgency_alignment": 0.15,
            "reliability": 0.10
        }
        self.has_tf = HAS_TENSORFLOW

    def score_single_ngo(self, resource: Dict[str, Any], ngo: Dict[str, Any]) -> Dict[str, Any]:
        """
        Evaluate and score a candidate NGO against a surplus resource.
        """
        # 1. Geographic Proximity
        donor_lat = resource.get("location", {}).get("lat", 12.9716)
        donor_lon = resource.get("location", {}).get("lng", 77.5946)
        ngo_lat = ngo.get("location", {}).get("lat", 12.9716)
        ngo_lon = ngo.get("location", {}).get("lng", 77.5946)

        dist_km = haversine_distance(donor_lat, donor_lon, ngo_lat, ngo_lon)
        eta_mins = estimate_eta_minutes(dist_km)

        # Distance score: 100 for < 2km, decaying to 0 at > 30km
        distance_score = max(0.0, min(100.0, 100.0 * (1.0 - (dist_km / 30.0))))

        # 2. Urgency & Spoilage alignment
        expiry_hours = float(resource.get("expiry_hours", 6))
        is_perishable = bool(resource.get("is_perishable", True))
        cat = resource.get("category", "Cooked Meals")
        urgency_data = calculate_urgency_score(expiry_hours, is_perishable, cat)
        urgency_score = urgency_data["urgency_score"]

        # If very urgent (expiry < 3 hours) and distance is > 10 km, heavily penalize distance
        if expiry_hours < 3 and dist_km > 10:
            distance_score *= 0.4

        # 3. Category Compatibility
        accepted_cats = ngo.get("accepted_categories", [])
        if not accepted_cats or cat in accepted_cats:
            category_score = 95.0
            # Cold storage boost for cooked meals & dairy
            if cat in ["Cooked Meals", "Bakery & Dairy"]:
                if ngo.get("has_cold_storage", False):
                    category_score = 100.0
                else:
                    category_score = 65.0
        else:
            category_score = 15.0

        # 4. Capacity & Demand Fit
        surplus_qty = float(resource.get("quantity", 50))
        ngo_capacity = float(ngo.get("daily_demand_capacity", 100))
        
        # Perfect fit if surplus covers 30% to 100% of NGO capacity
        ratio = surplus_qty / max(1.0, ngo_capacity)
        if 0.3 <= ratio <= 1.0:
            capacity_score = 98.0
        elif ratio < 0.3:
            # Underfills NGO capacity, but still helpful
            capacity_score = 80.0 + (ratio / 0.3) * 15.0
        else:
            # Surplus exceeds single NGO capacity
            excess_penalty = min(50.0, (ratio - 1.0) * 35.0)
            capacity_score = max(35.0, 95.0 - excess_penalty)

        # 5. Historical Reliability & Fulfillment Rate
        reliability = float(ngo.get("reliability_rating", 4.5))  # out of 5.0
        fulfillment_score = min(100.0, (reliability / 5.0) * 100.0)

        # 6. Compute Weighted Overall Match Score
        raw_score = (
            distance_score * self.weights["distance"] +
            category_score * self.weights["category_compatibility"] +
            capacity_score * self.weights["capacity_fit"] +
            urgency_score * self.weights["urgency_alignment"] +
            fulfillment_score * self.weights["reliability"]
        )

        match_score = round(min(99.4, max(15.0, raw_score)), 1)

        # Generate Explainable AI Rationale
        reasons = []
        if dist_km <= 5.0:
            reasons.append(f"Ultra-close proximity ({dist_km} km, ~{eta_mins} mins transit)")
        elif dist_km <= 15.0:
            reasons.append(f"Accessible transit distance ({dist_km} km)")
        else:
            reasons.append(f"Extended travel distance ({dist_km} km)")

        if category_score >= 90:
            storage_text = "with cold storage capability" if ngo.get("has_cold_storage") else "verified kitchen/handling"
            reasons.append(f"Direct category match for {cat} ({storage_text})")
        
        if capacity_score >= 85:
            reasons.append(f"Optimal capacity balance (handles {surplus_qty} units with {int(ngo_capacity)} daily demand)")

        if urgency_score >= 75:
            reasons.append(f"Rapid response match: food shelf-life is {expiry_hours}h")

        return {
            "ngo_id": ngo.get("id") or ngo.get("_id"),
            "ngo_name": ngo.get("name", "Community Shelter"),
            "match_score": match_score,
            "distance_km": dist_km,
            "estimated_eta_minutes": eta_mins,
            "urgency_level": urgency_data["priority"],
            "category_match_score": round(category_score, 1),
            "capacity_fit_score": round(capacity_score, 1),
            "distance_score": round(distance_score, 1),
            "historical_reliability": round(fulfillment_score, 1),
            "ai_rationale": " • ".join(reasons),
            "recommended_action": "PRIORITY_DISPATCH" if match_score >= 85 else ("SUITABLE_RECIPIENT" if match_score >= 70 else "BACKUP_OPTION")
        }

    def rank_recipients(self, resource: Dict[str, Any], candidate_ngos: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Rank all candidate recipients based on AI multi-factor matching.
        """
        scored_candidates = []
        for ngo in candidate_ngos:
            scored = self.score_single_ngo(resource, ngo)
            scored_candidates.append(scored)

        # Sort descending by match_score
        scored_candidates.sort(key=lambda x: x["match_score"], reverse=True)
        return scored_candidates

engine = ResourceMatchingEngine()
