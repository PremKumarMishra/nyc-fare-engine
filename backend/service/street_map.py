import dotenv
import httpx
import asyncio
import os
from fastapi.exceptions import HTTPException

HEADERS = {'User-Agent': 'NYCTaxiFareGBR/1.0'}
NYC_BOROUGHS = {
    "Manhattan",
    "Queens",
    "Brooklyn",
    "Bronx",
    "Staten Island",
}

METER2MILES = 1/1609

def parse_zone_json(json):
    addr = json.get("address",{})
    borough = "Unknown"
    keys = ("suburb", "city_district", "borough", "county")
    for k in keys:
        value = addr.get(k,"")
        for b in NYC_BOROUGHS:
            if b.lower() in value.lower():
                borough = b
                break
        if borough != "Unknown":
            break
    zone = json.get("name") or addr.get("neighbourhood") or addr.get("quarter") or borough
    return zone,borough

async def get_distance_miles(client:httpx.AsyncClient,slat:float,slng:float,dlat:float,dlng:float):
    distance = 0
    url = os.getenv("PROJECT_OSRM_API").format(slng,slat,dlng,dlat)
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
    if miles == 0:
        raise ValueError("Calculated trip distance must be greater than 0 miles")
    return miles


async def get_zones_info(pickup,dropoff) -> dict:
    zone_info = dict()
    pickup_lat,pickup_lng = pickup
    dropoff_lat,dropoff_lng = dropoff
    API_URL = os.getenv("OPEN_STREETMAP_API")
    try:
        async with httpx.AsyncClient(timeout=10.0,headers=HEADERS) as client:
            pickup_params = {"format": "jsonv2", "lat": pickup_lat, "lon":  pickup_lng,"addressdetails" : 1} 
            dropoff_params = {"format": "jsonv2", "lat": dropoff_lat, "lon":  dropoff_lng,"addressdetails" : 1} 
            pickup_resp,dropoff_resp = await asyncio.gather(
                client.get(API_URL,params=pickup_params),
                client.get(API_URL,params=dropoff_params)
            )
            pickup_resp.raise_for_status()
            dropoff_resp.raise_for_status()

            pickup_json = pickup_resp.json()
            dropoff_json = dropoff_resp.json()
            
            if not pickup_json.get("error") and not dropoff_json.get("error"):
                pickup_zone,pickup_borough = parse_zone_json(pickup_json)
                dropoff_zone,dropoff_borough = parse_zone_json(dropoff_json)
                zone_info["pickup_zone"] = pickup_zone
                zone_info["dropoff_zone"] = dropoff_zone
                zone_info["pickup_borough"] = pickup_borough
                zone_info["dropoff_borough"] = dropoff_borough
                zone_info["distance"] = await get_distance_miles(client,pickup_lat,pickup_lng,dropoff_lat,dropoff_lng)
            else:
                raise ValueError("Unable to reverse-geocode one or both location")
    except httpx.TimeoutException:
        raise HTTPException(status_code=504,detail="Gateway service timedout, please try again")

    except httpx.RequestError:
        raise HTTPException(status_code=502,detail="Failed to reach gateway service")

    except httpx.HTTPStatusError as ex:
        raise HTTPException(status_code=503,detail=f"External service returned with error {ex.response.status_code}")

    except ValueError as ex:
        raise HTTPException(status_code=500,detail=str(ex))
    
    return zone_info
        

if __name__ == "__main__":
    print(dotenv.load_dotenv("backend/.env"))
    print(asyncio.run(get_zones_info((40.76608, -73.92151),(40.64471, -73.78469))))
 
