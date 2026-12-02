import time
import numpy as np
from typing import List, Dict, Any
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error
from .geo import haversine_distance, estimate_eta_minutes
from .urgency import calculate_urgency_score


FEATURE_NAMES = [
    "distance_score",
    "category_score",
    "capacity_score",
    "urgency_score",
    "fulfillment_score",
    "spoilage_risk_flag",
]


def _compute_target_score(
    distance_score: float,
    category_score: float,
    capacity_score: float,
    urgency_score: float,
    fulfillment_score: float,
    spoilage_risk_flag: float,
) -> float:
    """Domain-calibrated suitability target used to train the ranking regressor."""
    base = (
        distance_score * 0.30
        + category_score * 0.25
        + capacity_score * 0.20
        + urgency_score * 0.15
        + fulfillment_score * 0.10
    )
    # Non-linear interaction: high spoilage risk severely degrades long-haul matches
    if spoilage_risk_flag > 0.5:
        base -= 18.0
    return float(min(99.5, max(15.0, base)))


class ResourceMatchingEngine:
    def __init__(self):
        self.weights = {
            "distance": 0.30,
            "category_compatibility": 0.25,
            "capacity_fit": 0.20,
            "urgency_alignment": 0.15,
            "reliability": 0.10,
        }
        self.model_type = "GradientBoostingRegressor (scikit-learn)"
        self.model, self.model_metrics = self._train_scoring_model()

    def _train_scoring_model(self):
        """Train a deterministic GradientBoostingRegressor on calibrated matching scenarios."""
        rng = np.random.default_rng(42)
        n_samples = 800

        dist_km = rng.uniform(0.2, 35.0, size=n_samples)
        expiry_hours = rng.uniform(0.5, 48.0, size=n_samples)
        category_score = rng.choice([15.0, 65.0, 95.0, 100.0], size=n_samples, p=[0.1, 0.2, 0.3, 0.4])
        capacity_score = rng.uniform(35.0, 98.0, size=n_samples)
        fulfillment_score = rng.uniform(60.0, 100.0, size=n_samples)

        distance_score = np.clip(100.0 * (1.0 - (dist_km / 30.0)), 0.0, 100.0)
        spoilage_risk = ((expiry_hours < 3.0) & (dist_km > 10.0)).astype(float)
        distance_score = np.where(spoilage_risk > 0.5, distance_score * 0.4, distance_score)

        urgency_score = np.clip(
            (100.0 / (1.0 + 0.08 * np.power(expiry_hours, 1.15))) * rng.uniform(0.7, 1.5, size=n_samples),
            10.0,
            100.0,
        )

        X = np.column_stack([
            distance_score,
            category_score,
            capacity_score,
            urgency_score,
            fulfillment_score,
            spoilage_risk,
        ])
        y = np.array([
            _compute_target_score(row[0], row[1], row[2], row[3], row[4], row[5])
            for row in X
        ])

        X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.2, random_state=42)

        model = GradientBoostingRegressor(
            n_estimators=90,
            max_depth=4,
            learning_rate=0.08,
            random_state=42,
        )
        model.fit(X_train, y_train)

        preds = model.predict(X_val)
        metrics = {
            "r2_score": round(float(r2_score(y_val, preds)), 4),
            "mae": round(float(mean_absolute_error(y_val, preds)), 3),
            "train_samples": int(len(X_train)),
            "val_samples": int(len(X_val)),
        }
        return model, metrics

    def _extract_features(self, resource: Dict[str, Any], ngo: Dict[str, Any]) -> Dict[str, Any]:
        donor_lat = resource.get("location", {}).get("lat", 12.9716)
        donor_lon = resource.get("location", {}).get("lng", 77.5946)
        ngo_lat = ngo.get("location", {}).get("lat", 12.9716)
        ngo_lon = ngo.get("location", {}).get("lng", 77.5946)

        dist_km = haversine_distance(donor_lat, donor_lon, ngo_lat, ngo_lon)
        eta_mins = estimate_eta_minutes(dist_km)

        distance_score = max(0.0, min(100.0, 100.0 * (1.0 - (dist_km / 30.0))))

        expiry_hours = float(resource.get("expiry_hours", 6))
        is_perishable = bool(resource.get("is_perishable", True))
        cat = resource.get("category", "Cooked Meals")
        urgency_data = calculate_urgency_score(expiry_hours, is_perishable, cat)
        urgency_score = urgency_data["urgency_score"]

        spoilage_risk_flag = 1.0 if (expiry_hours < 3 and dist_km > 10) else 0.0
        if spoilage_risk_flag > 0.5:
            distance_score *= 0.4

        accepted_cats = ngo.get("accepted_categories", [])
        if not accepted_cats or cat in accepted_cats:
            category_score = 95.0
            if cat in ["Cooked Meals", "Bakery & Dairy"]:
                category_score = 100.0 if ngo.get("has_cold_storage", False) else 65.0
        else:
            category_score = 15.0

        surplus_qty = float(resource.get("quantity", 50))
        ngo_capacity = float(ngo.get("daily_demand_capacity", 100))
        ratio = surplus_qty / max(1.0, ngo_capacity)
        if 0.3 <= ratio <= 1.0:
            capacity_score = 98.0
        elif ratio < 0.3:
            capacity_score = 80.0 + (ratio / 0.3) * 15.0
        else:
            excess_penalty = min(50.0, (ratio - 1.0) * 35.0)
            capacity_score = max(35.0, 95.0 - excess_penalty)

        reliability = float(ngo.get("reliability_rating", 4.5))
        fulfillment_score = min(100.0, (reliability / 5.0) * 100.0)

        return {
            "dist_km": dist_km,
            "eta_mins": eta_mins,
            "expiry_hours": expiry_hours,
            "cat": cat,
            "surplus_qty": surplus_qty,
            "ngo_capacity": ngo_capacity,
            "urgency_data": urgency_data,
            "distance_score": distance_score,
            "category_score": category_score,
            "capacity_score": capacity_score,
            "urgency_score": urgency_score,
            "fulfillment_score": fulfillment_score,
            "spoilage_risk_flag": spoilage_risk_flag,
        }

    def score_single_ngo(self, resource: Dict[str, Any], ngo: Dict[str, Any]) -> Dict[str, Any]:
        """Evaluate and score a candidate NGO using the scikit-learn GradientBoostingRegressor."""
        f = self._extract_features(resource, ngo)

        feature_vector = np.array([[
            f["distance_score"],
            f["category_score"],
            f["capacity_score"],
            f["urgency_score"],
            f["fulfillment_score"],
            f["spoilage_risk_flag"],
        ]])
        predicted = float(self.model.predict(feature_vector)[0])
        match_score = round(min(99.5, max(15.0, predicted)), 1)

        reasons = []
        if f["dist_km"] <= 5.0:
            reasons.append(f"Close proximity ({f['dist_km']} km, ~{f['eta_mins']} mins transit)")
        elif f["dist_km"] <= 15.0:
            reasons.append(f"Accessible transit distance ({f['dist_km']} km)")
        else:
            reasons.append(f"Extended travel distance ({f['dist_km']} km)")

        if f["spoilage_risk_flag"] > 0.5:
            reasons.append("Spoilage risk penalty applied (short shelf-life vs travel distance)")

        if f["category_score"] >= 90:
            storage_text = "with cold storage capability" if ngo.get("has_cold_storage") else "verified kitchen/handling"
            reasons.append(f"Direct category match for {f['cat']} ({storage_text})")
        elif f["category_score"] == 65.0:
            reasons.append(f"Accepted category ({f['cat']}), lacks cold storage")

        if f["capacity_score"] >= 85:
            reasons.append(f"Good capacity fit ({f['surplus_qty']} units vs {int(f['ngo_capacity'])} daily demand)")

        if f["urgency_score"] >= 75:
            reasons.append(f"Urgent shelf-life window: {f['expiry_hours']}h remaining")

        return {
            "ngo_id": ngo.get("id") or ngo.get("_id"),
            "ngo_name": ngo.get("name", "Community Shelter"),
            "match_score": match_score,
            "distance_km": f["dist_km"],
            "estimated_eta_minutes": f["eta_mins"],
            "urgency_level": f["urgency_data"]["priority"],
            "category_match_score": round(f["category_score"], 1),
            "capacity_fit_score": round(f["capacity_score"], 1),
            "distance_score": round(f["distance_score"], 1),
            "historical_reliability": round(f["fulfillment_score"], 1),
            "ai_rationale": " • ".join(reasons) if reasons else "Evaluated across proximity, capacity, and category criteria",
            "recommended_action": "PRIORITY_DISPATCH" if match_score >= 85 else ("SUITABLE_RECIPIENT" if match_score >= 70 else "BACKUP_OPTION"),
        }

    def rank_recipients(self, resource: Dict[str, Any], candidate_ngos: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Rank all candidate recipients by predicted suitability score."""
        started = time.perf_counter()
        scored_candidates = [self.score_single_ngo(resource, ngo) for ngo in candidate_ngos]
        scored_candidates.sort(key=lambda x: x["match_score"], reverse=True)
        self.last_inference_ms = round((time.perf_counter() - started) * 1000, 2)
        return scored_candidates


engine = ResourceMatchingEngine()
