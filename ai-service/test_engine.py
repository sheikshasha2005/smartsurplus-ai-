import unittest
from model.matcher import engine
from model.geo import haversine_distance, estimate_eta_minutes
from model.urgency import calculate_urgency_score


class TestMatchingEngine(unittest.TestCase):
    def setUp(self):
        self.resource = {
            "id": "res_001",
            "title": "50 Portions Veg Biryani & Curry",
            "category": "Cooked Meals",
            "quantity": 50,
            "expiry_hours": 3.5,
            "is_perishable": True,
            "location": {"lat": 12.9716, "lng": 77.5946},
        }
        self.candidates = [
            {
                "id": "ngo_01",
                "name": "City Hope Children's Shelter",
                "location": {"lat": 12.9850, "lng": 77.6050},
                "accepted_categories": ["Cooked Meals", "Bakery & Dairy", "Packaged Goods"],
                "daily_demand_capacity": 60,
                "has_cold_storage": True,
                "reliability_rating": 4.9,
            },
            {
                "id": "ngo_02",
                "name": "Grace Elder Haven",
                "location": {"lat": 13.0450, "lng": 77.6550},
                "accepted_categories": ["Cooked Meals", "Dry Rations"],
                "daily_demand_capacity": 40,
                "has_cold_storage": False,
                "reliability_rating": 4.5,
            },
            {
                "id": "ngo_03",
                "name": "Green Earth Recycling Trust",
                "location": {"lat": 12.9300, "lng": 77.5300},
                "accepted_categories": ["Non-Food Essentials"],
                "daily_demand_capacity": 150,
                "has_cold_storage": False,
                "reliability_rating": 4.2,
            },
        ]

    def test_model_validation_quality(self):
        self.assertGreaterEqual(engine.model_metrics["r2_score"], 0.90)
        self.assertLessEqual(engine.model_metrics["mae"], 3.0)

    def test_haversine_distance(self):
        self.assertEqual(haversine_distance(12.9716, 77.5946, 12.9716, 77.5946), 0.0)
        d = haversine_distance(12.9716, 77.5946, 12.9850, 77.6050)
        self.assertTrue(1.5 < d < 2.5)
        self.assertGreaterEqual(estimate_eta_minutes(d), 10)

    def test_urgency_monotonicity(self):
        urgent = calculate_urgency_score(1.5, True, "Cooked Meals")
        later = calculate_urgency_score(18.0, True, "Cooked Meals")
        dry = calculate_urgency_score(18.0, False, "Dry Rations")
        self.assertGreater(urgent["urgency_score"], later["urgency_score"])
        self.assertGreater(later["urgency_score"], dry["urgency_score"])

    def test_ranking_prefers_compatible_nearby_ngo(self):
        ranked = engine.rank_recipients(self.resource, self.candidates)
        self.assertEqual(len(ranked), 3)
        self.assertEqual(ranked[0]["ngo_id"], "ngo_01")
        self.assertEqual(ranked[-1]["ngo_id"], "ngo_03")
        self.assertGreater(ranked[0]["match_score"], ranked[1]["match_score"])

    def test_spoilage_penalty_for_short_expiry_long_distance(self):
        short_expiry = {**self.resource, "expiry_hours": 1.5}
        far_ngo = {**self.candidates[0], "id": "ngo_far", "location": {"lat": 13.15, "lng": 77.75}}
        near_ngo = self.candidates[0]
        far_score = engine.score_single_ngo(short_expiry, far_ngo)["match_score"]
        near_score = engine.score_single_ngo(short_expiry, near_ngo)["match_score"]
        self.assertGreater(near_score - far_score, 20.0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
