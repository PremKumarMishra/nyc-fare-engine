from sklearn.base import BaseEstimator,TransformerMixin
import pandas as pd
import numpy as np
class FeatureTransformer(BaseEstimator,TransformerMixin):
    def __init__(self,pickup_col,drop_original=True,include_cyclical=True,include_weekend=True):
        super().__init__()
        self.pickup_col = pickup_col
        self.drop_original = drop_original
        self.include_cyclical = include_cyclical
        self.include_weekend = include_weekend

    def fit(self,X,y=None):
        return self

    def transform(self,X):
        df = X.copy()
        dt = pd.to_datetime(df[self.pickup_col],errors='coerce')
        hour = dt.dt.hour
        day_of_week = dt.dt.dayofweek
        df["pickup_hour"] = hour
        df["pickup_dayofweek"] = day_of_week
        if self.include_cyclical:
            df["hour_sin"] = np.sin(2 * np.pi * hour / 24)
            df["hour_cos"] = np.cos(2 * np.pi * hour / 24)
            df["dow_sin"] = np.sin(2 * np.pi * day_of_week / 7)
            df["dow_cos"] = np.cos(2 * np.pi * day_of_week / 7)
        if self.include_weekend:
            df["is_weekend"] = day_of_week.isin([5,6]).astype(float)
        if self.drop_original and self.pickup_col in df:
            df.drop(columns = [self.pickup_col],axis=1,inplace=True)
        return df