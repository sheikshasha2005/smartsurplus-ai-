from model.matcher import engine

resource = {
    "id": "res_001",
    "title": "50 Portions Veg Biryani & Curry",
    "category": "Cooked Meals",
    "quantity": 50,
    "expiry_hours": 3.5,
    "is_perishable": True,
    "location": {"lat": 12.9716, "lng": 77.5946}
}

candidates = [
    {
        "id": "ngo_01",
        "name": "City Hope Children's Shelter",
        "location": {"lat": 12.9850, "lng": 77.6050},
        "accepted_categories": ["Cooked Meals", "Bakery & Dairy", "Packaged Goods"],
        "daily_demand_capacity": 60,
        "has_cold_storage": True,
        "reliability_rating": 4.9
    },
    {
        "id": "ngo_02",
        "name": "Grace Elder Haven",
        "location": {"lat": 13.0450, "lng": 77.6550},
        "accepted_categories": ["Cooked Meals", "Dry Rations"],
        "daily_demand_capacity": 40,
        "has_cold_storage": False,
        "reliability_rating": 4.5
    },
    {
        "id": "ngo_03",
        "name": "Green Earth Recycling Trust",
        "location": {"lat": 12.9300, "lng": 77.5300},
        "accepted_categories": ["Non-Food Essentials"],
        "daily_demand_capacity": 150,
        "has_cold_storage": False,
        "reliability_rating": 4.2
    }
]

ranked = engine.rank_recipients(resource, candidates)
print("=== AI MATCHING RESULTS ===")
for i, r in enumerate(ranked, 1):
    print(f"{i}. {r['ngo_name']} -> Score: {r['match_score']}% | Dist: {r['distance_km']}km | Urgency: {r['urgency_level']}")
    print(f"   AI Rationale: {r['ai_rationale']}")
