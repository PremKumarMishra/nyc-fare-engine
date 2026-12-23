from pydantic import BaseModel,Field,computed_field
from typing import Annotated,List
from datetime import datetime

class ZoneCoords(BaseModel):
    lat : Annotated[float,Field(...,title="Latitude",description="Zone Coordinate Latitude",ge=40.4960,le=40.9156)]
    lng : Annotated[float,Field(...,title="Longitue",description="Zone Coordinate Longitude",ge=-74.2572,le=-73.6992)]

class RideRequest(BaseModel):
    pickup : Annotated[datetime,Field(...,title="Pickup Time",description="User Pickup Time")]
    passengers : Annotated[int,Field(...,title="Passanger",description="Number Of Passangers For Ride",gt=0,le=4)]
    pickup_zone : ZoneCoords
    dropoff_zone : ZoneCoords

class Fare(BaseModel):
    pickup : datetime
    passengers : int
    pickup_zone : str
    dropoff_zone : str
    pickup_borough: str
    dropoff_borough : str
    distance : float
    fare : float
    
