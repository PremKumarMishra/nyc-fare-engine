# NYC Taxi Fare Engine

An end-to-end NYC taxi fare prediction application. Users select pickup and dropoff locations on an interactive map, and a FastAPI backend returns an estimated fare using a trained Gradient Boosting Regressor.

The project includes a React user interface, a FastAPI prediction service, local NYC taxi-zone lookup, Haversine route-distance calculation, and a Jupyter notebook that documents the data preparation, model comparison, tuning, and evaluation workflow.

## Features

- Interactive NYC map with pickup and dropoff selection
- Passenger count selection
- Fare, route distance, zone, and borough results
- Light and dark themes
- Dedicated model case-study page with feature and performance charts
- REST API with health and fare-prediction endpoints
- Pre-trained Gradient Boosting model bundled with the backend

## Tech Stack

**Frontend**

- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Leaflet and OpenStreetMap tiles
- Axios
- React Router

**Backend**

- FastAPI
- Pydantic
- Pandas
- scikit-learn
- Joblib
- Shapely
- Local NYC GeoJSON taxi-zone data
- Haversine distance calculation

## Project Structure

```text
nyc-fare-engine/
├── backend/
│   ├── app.py                           # FastAPI application and prediction endpoint
│   ├── project.ipynb                    # Data analysis and model training notebook
│   ├── data/
│   │   ├── model/NYC_Taxi_GBR.joblib   # Trained fare prediction model
│   │   └── zones/
│   │       └── NYC_taxi_zones.geojson  # NYC taxi-zone polygons and borough metadata
│   ├── ml/transformers/
│   │   └── feature_transformer.py      # Temporal feature engineering
│   ├── schema/
│   │   └── ride.py                     # Request and response models
│   └── service/
│       └── street_map.py               # Taxi-zone lookup and Haversine distance service
└── frontend/
    ├── src/
    │   ├── components/                 # Map, result, navigation, and modal UI
    │   └── context/                    # Shared modal state
    └── public/assets/                  # Model comparison charts
```

## How It Works

1. The frontend accepts a pickup point, dropoff point, and passenger count.
2. FastAPI validates the coordinates and ride payload.
3. The backend uses a local NYC taxi-zone GeoJSON dataset and Shapely point-in-polygon checks to find pickup and dropoff zones and boroughs without a geocoding API.
4. The backend calculates trip distance with the Haversine formula, so prediction availability does not depend on an external routing-distance service.
5. The Gradient Boosting pipeline combines the temporal, passenger, zone, borough, and distance features to estimate the fare.

## Prerequisites

- Python 3.10 or newer
- Node.js 20 or newer
- npm

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/PremKumarMishra/nyc-fare-engine.git
cd nyc-fare-engine
```

### 2. Configure the backend

Create a Python virtual environment and install the backend dependencies:

```bash
python -m venv .venv
source .venv/bin/activate
pip install fastapi "uvicorn[standard]" python-dotenv joblib pandas scikit-learn shapely
```

Create `backend/.env`:

```dotenv
CORS_ORIGIN=http://localhost:5173
```

### 3. Configure the frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:8000
```

## Running Locally

Start the backend from the repository root:

```bash
cd backend
uvicorn app:app --reload --port 8000
```

The backend is available at `http://localhost:8000`, with interactive API documentation at `http://localhost:8000/docs`.

In a second terminal, start the frontend:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`.

## API

### Health check

```http
GET /health
```

Example response:

```json
{
  "status": "Online"
}
```

### Predict fare

```http
POST /predict
Content-Type: application/json
```

```json
{
  "pickup": "2026-12-23T14:21:30.639Z",
  "passengers": 1,
  "pickup_zone": {
    "lat": 40.76608,
    "lng": -73.92151
  },
  "dropoff_zone": {
    "lat": 40.64471,
    "lng": -73.78469
  }
}
```

Example response:

```json
{
  "pickup": "2026-12-23T14:21:30.639Z",
  "passengers": 1,
  "pickup_zone": "Astoria",
  "dropoff_zone": "Woodhaven",
  "pickup_borough": "Queens",
  "dropoff_borough": "Queens",
  "distance": 8.42,
  "fare": 28.75
}
```

## Model Development

The `backend/project.ipynb` notebook contains the complete model-building process:

- Exploratory data analysis on the Seaborn NYC taxis dataset
- Target variable and feature selection
- Leakage-prone and post-trip feature removal
- Stratified distance-based sampling
- Temporal and cyclical pickup-time features
- Numerical scaling
- One-hot encoding for boroughs
- Target encoding for pickup and dropoff zones
- Baseline model comparison
- Random Forest and Gradient Boosting hyperparameter tuning
- Final model serialization with Joblib

### Model Pipeline Architecture

The custom transformer extracts pickup-time features before the parallel column pipelines encode numerical, borough, and taxi-zone inputs. The transformed columns feed the final Gradient Boosting Regressor.

```mermaid
%%{init: {"flowchart": {"htmlLabels": true, "curve": "basis"}}}%%
flowchart TD
    A["Ride inputs<br/>pickup time, passengers, distance,<br/>pickup/dropoff zones and boroughs"] --> B["FeatureTransformer"]
    B --> C["ColumnTransformer"]

    subgraph P["Parallel Column Pipelines"]
        direction LR
        D["Numerical pipeline"] --> D1["SimpleImputer"]
        D1 --> D2["StandardScaler"]

        E["Borough pipeline"] --> E1["SimpleImputer"]
        E1 --> E2["OneHotEncoder"]

        F["Zone pipeline"] --> F1["SimpleImputer"]
        F1 --> F2["TargetEncoder"]
        F2 --> F3["StandardScaler"]
    end

    C --> D
    C --> E
    C --> F
    D2 --> G["Feature matrix"]
    E2 --> G
    F3 --> G
    G --> H["GradientBoostingRegressor"]
    H --> I["Estimated fare"]

    classDef centered text-align:center;
    class A,B,C,P,D,D1,D2,E,E1,E2,F,F1,F2,F3,G,H,I centered;
```

### Baseline Model Comparison

The first six regression models were benchmarked on R², RMSE, and MAE. Higher R² and lower error metrics indicate better performance.

| R² score | RMSE | MAE |
| --- | --- | --- |
| ![R² score comparison](frontend/public/assets/r2-comparison.png) | ![RMSE comparison](frontend/public/assets/rmse-comparison.png) | ![MAE comparison](frontend/public/assets/mae-comparison.png) |

Random Forest and Gradient Boosting Regressor were the strongest baseline candidates and were selected for hyperparameter tuning.

### Tuned Final Models

The tuned Random Forest and Gradient Boosting Regressors were compared before Joblib serialization:

![Tuned model comparison](frontend/public/assets/tuned-models-comparison.png)

The frontend `/study` route provides a visual summary of the pipeline and model comparisons.

## Frontend Commands

```bash
npm run dev      # Start the Vite development server
npm run build    # Type-check and create a production build
npm run lint     # Run ESLint
npm run preview  # Preview the production build locally
```