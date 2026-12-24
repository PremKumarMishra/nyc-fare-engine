import dotenv
import httpx
import asyncio
import os
import json
from pathlib import Path
from fastapi.exceptions import HTTPException
from shapely.geometry import Point,shape
from shapely.prepared import prep
from typing import Tuple
from functools import lru_cache
import math

HEADERS = {'User-Agent': 'NYCTaxiFareGBR/1.0'}
NYC_ZONES = []

METER2MILES = 1/1609

def load_taxi_zones(path:str):
    with open(path,"r",encoding="utf-8") as file:
        geo_json = json.load(file)
        for feature in geo_json.get("features",[]):
            props = feature.get("properties",{})
            geometry = shape(feature["geometry"])
            NYC_ZONES.append(
                {
                    "zone" : props.get("zone","Missing"),
                    "borough" : props.get("borough","Unknown"),
                    "geometry" : geometry,
                    "prepared" : prep(geometry)
                }
            )

@lru_cache(maxsize=2048)
def lookup_nyc_zone(lat:float,lng:float) -> Tuple[str,str]:
    pt = Point(lng,lat)
    for entry in NYC_ZONES:
        if entry["prepared"].contains(pt):
            return entry["zone"],entry["borough"]

    nearest = min(NYC_ZONES,key=lambda z: z["geometry"].distance(pt))
    if nearest["geometry"].distance(pt) < 0.003:
        return nearest["zone"],nearest["borough"]

    raise ValueError("Selected coordinates are outside valid NYC Taxi Zones.")

def haversine_miles(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 3958.8
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)) * 1.35


async def get_distance_miles(client:httpx.AsyncClient,slat:float,slng:float,dlat:float,dlng:float):
    distance = 0
    url = os.getenv("PROJECT_OSRM_API").format(slng,slat,dlng,dlat)
    try:
        resp = await client.get(url)
        resp.raise_for_status()
        json = resp.json()
        if json.get("code").lower() == "ok":
            routes = json.get("routes",[])
            if routes:
                distance = routes[0].get("distance",0.0)
            else:
                raise ValueError("Internal api service returned no information")    
        else:
            raise ValueError("No drivable route found between the selected coordinates.")
        miles = distance * METER2MILES 
        if miles > 0:
            return miles
    except (httpx.HTTPError,httpx.TimeoutException,ValueError):
        pass
    miles = haversine_miles(slat,slng,dlat,dlng)
    if miles == 0:
        raise ValueError("Calculated trip distance must be greater than 0 miles")
    return miles


async def get_zones_info(pickup,dropoff) -> dict:
    zone_info = dict()
    pickup_lat,pickup_lng = pickup
    dropoff_lat,dropoff_lng = dropoff
    try:
        pickup_zone, pickup_borough = lookup_nyc_zone(round(pickup_lat, 4), round(pickup_lng, 4))
        dropoff_zone, dropoff_borough = lookup_nyc_zone(round(dropoff_lat, 4), round(dropoff_lng, 4))
        async with httpx.AsyncClient(timeout=8.0,headers=HEADERS) as client:
            distance = await get_distance_miles(client,pickup_lat,pickup_lng,dropoff_lat,dropoff_lng)
            zone_info["pickup_zone"] = pickup_zone
            zone_info["dropoff_zone"] = dropoff_zone
            zone_info["pickup_borough"] = pickup_borough
            zone_info["dropoff_borough"] = dropoff_borough
            zone_info["distance"] = distance
            
    except ValueError as ex:
        raise HTTPException(status_code=400,detail=str(ex))
    
    return zone_info
        

if __name__ == "__main__":
    print(dotenv.load_dotenv("backend/.env"))
    load_taxi_zones(os.getenv("GEO_JSON_PATH"))
    print(asyncio.run(get_zones_info((40.76608, -73.92151),(40.64471, -73.78469))))
 
