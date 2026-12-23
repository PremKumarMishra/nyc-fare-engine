# sample_ride = pd.DataFrame([{
#     "pickup": "2019-03-15 17:30:00",
#     "passengers": 1,
#     "distance": 3.2,
#     "color": "yellow",
#     "payment": "credit card",
#     "pickup_borough": "Manhattan",
#     "dropoff_borough": "Manhattan",
#     "pickup_zone": "Midtown Center",
#     "dropoff_zone": "Upper East Side South",
# }])


# import requests

# OPEN_STREETMAP_API = 'https://nominatim.openstreetmap.org/reverse'
# params = {"format": "jsonv2", "lat": 40.5788, "lon":  -73.9634,"addressdetails" : 1} 
# headers={ 'User-Agent': 'NYCTaxiFareEstimator/1.0' }
# resp = requests.get(OPEN_STREETMAP_API,params,headers=headers)
# print(resp.json())


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import HTTPException
import dotenv
import joblib
from schema.ride import RideRequest,Fare
from service.street_map import get_zones_info
import pandas as pd
import os

#Load Env File
dotenv.load_dotenv(".env")
nyc_model = joblib.load("data/model/NYC_Taxi_GBR.joblib")


app = FastAPI(title="NewYork Taxi Backend",description="A micro backend server for exposing model with frontend",version="1.0")
app.add_middleware(CORSMiddleware,allow_credentials=True,allow_origins=[os.getenv("CORS_ORIGIN")],allow_methods=["*"],allow_headers=["*"])

@app.get("/health")
async def health():
    return JSONResponse({'status' : 'Online'})

@app.post("/predict",response_model=Fare)
async def predict(ride:RideRequest):
    geo_pickup_zone = (ride.pickup_zone.lat,ride.pickup_zone.lng)
    geo_dropoff_zone = (ride.dropoff_zone.lat,ride.dropoff_zone.lng)
    
    zone_info = await get_zones_info(geo_pickup_zone,geo_dropoff_zone)
    if not zone_info:
        raise HTTPException(status_code=400,detail="Failed to resolve NYC zones or route for these coordinates")

    df = pd.DataFrame([{
        "pickup" : ride.pickup,
        "passengers": ride.passengers,
        "color": "yellow",
        "payment": "credit card",
        **zone_info
    }])
    fare = nyc_model.predict(df)
    print(fare)
    fare_model = Fare(pickup=ride.pickup,passengers=ride.passengers,**zone_info,fare=fare)
    return fare_model.model_dump(mode="json")




    
