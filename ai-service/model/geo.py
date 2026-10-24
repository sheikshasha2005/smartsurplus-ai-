import math

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points on Earth in kilometers.
    """
    R = 6371.0  # Earth's radius in kilometers
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)

def estimate_eta_minutes(distance_km: float, is_urban: bool = True) -> int:
    """
    Estimate travel time in minutes based on urban or suburban speed.
    """
    avg_speed_kmh = 25.0 if is_urban else 40.0
    transit_hours = distance_km / avg_speed_kmh
    # Base prep time + buffer
    return max(10, round(transit_hours * 60 + 10))
