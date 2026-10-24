from datetime import datetime, timezone

def calculate_urgency_score(expiry_hours: float, is_perishable: bool, resource_category: str) -> dict:
    """
    Computes an urgency metric (0 - 100) and priority level based on remaining shelf life.
    Perishable categories (Cooked Food, Dairy) have accelerated decay curves.
    """
    category_weights = {
        "Cooked Meals": 1.5,
        "Bakery & Dairy": 1.3,
        "Fresh Produce": 1.1,
        "Packaged Goods": 0.7,
        "Dry Rations": 0.5,
        "Non-Food Essentials": 0.3
    }
    weight = category_weights.get(resource_category, 1.0) if is_perishable else 0.4
    
    if expiry_hours <= 0:
        return {
            "urgency_score": 100.0,
            "priority": "CRITICAL",
            "hours_remaining": 0.0,
            "warning": "Resource has reached or exceeded stated expiry."
        }
    
    # Non-linear decay: urgency drops as expiry hours increase
    # If expiry_hours is 2 hours, 100 / (1 + 0.1 * 2) * weight ~ 83 * 1.5 -> clamped to 100
    decay_base = 100.0 / (1.0 + 0.08 * (expiry_hours ** 1.15))
    score = min(100.0, max(10.0, decay_base * weight))
    score = round(score, 1)

    if score >= 80:
        priority = "CRITICAL"
    elif score >= 60:
        priority = "HIGH"
    elif score >= 40:
        priority = "MEDIUM"
    else:
        priority = "NORMAL"

    return {
        "urgency_score": score,
        "priority": priority,
        "hours_remaining": round(expiry_hours, 1),
        "warning": None if score < 75 else "Immediate dispatch required within 2 hours"
    }
