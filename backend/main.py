
import joblib
import pandas as pd
from fastapi import FastAPI, Query
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
from typing import Optional
import os
from os.path import join, dirname
from dotenv import load_dotenv

dotenv_path = join(dirname(__file__), '.env')
load_dotenv(dotenv_path)

MODEL_PATH = os.environ.get("MODEL_PATH")
DATA_PATH = os.environ.get("DATA_PATH")

# Initialize FastAPI app
app = FastAPI()

# CORS middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)


try:
    model = joblib.load(MODEL_PATH)
    df_raw = pd.read_csv(DATA_PATH)
    # Handle the space in TotalCharges and convert to numeric, like in the notebook
    df_raw['TotalCharges'] = df_raw['TotalCharges'].replace(' ', np.nan).astype(float)
    df_raw['TotalCharges'] = df_raw['TotalCharges'].fillna(df_raw['TotalCharges'].median())


except Exception as e:
    model = None
    df_raw = None
    print(f"Error loading model or data: {e}")

# Define the input data model for prediction
class CustomerData(BaseModel):
    gender: str
    SeniorCitizen: int
    Partner: str
    Dependents: str
    tenure: int
    PhoneService: str
    MultipleLines: str
    InternetService: str
    OnlineSecurity: str
    OnlineBackup: str
    DeviceProtection: str
    TechSupport: str
    StreamingTV: str
    StreamingMovies: str
    Contract: str
    PaperlessBilling: str
    PaymentMethod: str
    MonthlyCharges: float
    TotalCharges: float

# Define the expected columns after one-hot encoding, based on the notebook
# This is crucial for ensuring the prediction input matches the model's training data
EXPECTED_COLUMNS = [
    'gender', 'SeniorCitizen', 'Partner', 'Dependents', 'PhoneService',
    'OnlineSecurity', 'OnlineBackup', 'DeviceProtection', 'TechSupport',
    'StreamingTV', 'StreamingMovies', 'PaperlessBilling', 'MonthlyCharges',
    'TotalCharges', 'MultipleLines_No phone service', 'MultipleLines_Yes',
    'InternetService_Fiber optic', 'InternetService_No',
    'Contract_One year', 'Contract_Two year',
    'PaymentMethod_Credit card (automatic)', 'PaymentMethod_Electronic check',
    'PaymentMethod_Mailed check', 'tenure_2', 'tenure_3', 'tenure_4', 'tenure_5'
]

def tenure_lab(period):
    if period <= 12: return 1
    elif 12 < period <= 24: return 2
    elif 24 < period <= 36: return 3
    elif 36 < period <= 48: return 4
    elif 48 < period <= 60: return 5
    else: return 6 # Adjusted to handle all cases, notebook had a gap

@app.get("/")
def read_root():
    return {"message": "Welcome to the Churn Prediction API"}

@app.post("/predict")
def predict_churn(data: CustomerData):
    if not model:
        return {"error": "Model is not loaded"}

    try:
        # Convert input data to a pandas DataFrame
        input_df = pd.DataFrame([data.dict()])

        # --- Start Feature Engineering (must match the notebook) ---
        
        # 1. Binary mapping
        binary_map = {'Yes': 1, 'No': 0}
        for col in ['Partner', 'Dependents', 'PhoneService', 'PaperlessBilling']:
            input_df[col] = input_df[col].map(binary_map)
        
        input_df['gender'] = input_df['gender'].map({'Male': 1, 'Female': 0})

        for col in ['OnlineSecurity', 'OnlineBackup', 'DeviceProtection', 'TechSupport', 'StreamingTV', 'StreamingMovies']:
            input_df[col] = input_df[col].replace({'No internet service': 'No'}).map(binary_map)

        # 2. Tenure grouping
        input_df['tenure'] = input_df['tenure'].apply(tenure_lab)

        # 3. One-hot encoding for categorical variables
        categorical_cols = ['MultipleLines', 'InternetService', 'Contract', 'PaymentMethod', 'tenure']
        input_df = pd.get_dummies(input_df, columns=categorical_cols, drop_first=True, dtype='uint8')

        # 4. Align columns with the model's training data
        # Add missing columns and fill with 0, then reorder
        for col in EXPECTED_COLUMNS:
            if col not in input_df.columns:
                input_df[col] = 0
        
        input_df = input_df[EXPECTED_COLUMNS]

        # --- End Feature Engineering ---

        # Make prediction
        prediction = model.predict(input_df)
        probability = model.predict_proba(input_df)

        churn_status = "Yes" if prediction[0] == 1 else "No"
        churn_probability = probability[0][1] # Probability of churning

        return {
            "prediction": churn_status,
            "probability_of_churn": f"{churn_probability:.2f}"
        }
    except Exception as e:
        return {"error": f"Prediction failed: {str(e)}"}

# --- Visualization Endpoints ---

@app.get("/api/charts/churn-distribution")
def get_churn_distribution():
    if df_raw is None:
        return {"error": "Data not loaded"}
    churn_counts = df_raw['Churn'].value_counts().to_dict()
    return {"labels": list(churn_counts.keys()), "values": list(churn_counts.values())}

@app.get("/api/charts/churn-by-contract")
def get_churn_by_contract():
    if df_raw is None:
        return {"error": "Data not loaded"}
    data = df_raw.groupby('Contract')['Churn'].value_counts().unstack().fillna(0)
    data = data.rename(columns={'No': 'No_Churn', 'Yes': 'Churn'})
    chart_data = {
        "labels": data.index.tolist(),
        "datasets": [
            {"label": "Not Churned", "data": data['No_Churn'].tolist(), "backgroundColor": "rgba(75, 192, 192, 0.5)"},
            {"label": "Churned", "data": data['Churn'].tolist(), "backgroundColor": "rgba(255, 99, 132, 0.5)"}
        ]
    }
    return chart_data

@app.get("/api/charts/churn-by-payment-method")
def get_churn_by_payment_method():
    if df_raw is None:
        return {"error": "Data not loaded"}
    data = df_raw.groupby('PaymentMethod')['Churn'].value_counts().unstack().fillna(0)
    data = data.rename(columns={'No': 'No_Churn', 'Yes': 'Churn'})
    chart_data = {
        "labels": data.index.tolist(),
        "datasets": [
            {"label": "Not Churned", "data": data['No_Churn'].tolist(), "backgroundColor": "rgba(75, 192, 192, 0.5)"},
            {"label": "Churned", "data": data['Churn'].tolist(), "backgroundColor": "rgba(255, 99, 132, 0.5)"}
        ]
    }
    return chart_data

# --- New Analytics Endpoints ---

@app.get("/api/analytics/kpi")
def get_kpi_metrics():
    if df_raw is None:
        return {"error": "Data not loaded"}
    
    total_customers = len(df_raw)
    churned_customers = len(df_raw[df_raw['Churn'] == 'Yes'])
    churn_rate = (churned_customers / total_customers) * 100
    retention_rate = 100 - churn_rate
    avg_monthly_charges = df_raw['MonthlyCharges'].mean()
    avg_total_charges = df_raw['TotalCharges'].mean()
    
    return {
        "total_customers": total_customers,
        "churned_customers": churned_customers,
        "active_customers": total_customers - churned_customers,
        "churn_rate": round(churn_rate, 2),
        "retention_rate": round(retention_rate, 2),
        "avg_monthly_charges": round(avg_monthly_charges, 2),
        "avg_total_charges": round(avg_total_charges, 2)
    }

@app.get("/api/analytics/customer-segments")
def get_customer_segments():
    if df_raw is None:
        return {"error": "Data not loaded"}
    
    # Segment customers by tenure groups
    df_temp = df_raw.copy()
    df_temp['tenure_group'] = df_temp['tenure'].apply(
        lambda x: 'New (0-12 months)' if x <= 12 else
                  'Growing (13-24 months)' if x <= 24 else
                  'Established (25-48 months)' if x <= 48 else
                  'Loyal (49+ months)'
    )
    
    segment_data = df_temp.groupby('tenure_group').agg({
        'customerID': 'count',
        'MonthlyCharges': 'mean',
        'TotalCharges': 'mean',
        'Churn': lambda x: (x == 'Yes').sum()
    }).reset_index()
    
    segment_data['churn_rate'] = (segment_data['Churn'] / segment_data['customerID']) * 100
    
    return {
        "segments": segment_data['tenure_group'].tolist(),
        "customer_counts": segment_data['customerID'].tolist(),
        "avg_monthly_charges": [round(x, 2) for x in segment_data['MonthlyCharges'].tolist()],
        "avg_total_charges": [round(x, 2) for x in segment_data['TotalCharges'].tolist()],
        "churn_rates": [round(x, 2) for x in segment_data['churn_rate'].tolist()]
    }

@app.get("/api/analytics/revenue-analysis")
def get_revenue_analysis():
    if df_raw is None:
        return {"error": "Data not loaded"}
    
    # Revenue by service type
    service_revenue = {
        'internet_service': df_raw.groupby('InternetService')['TotalCharges'].sum().to_dict(),
        'contract_type': df_raw.groupby('Contract')['TotalCharges'].sum().to_dict(),
        'payment_method': df_raw.groupby('PaymentMethod')['TotalCharges'].sum().to_dict()
    }
    
    # Monthly vs Total charges correlation
    charges_correlation = df_raw[['MonthlyCharges', 'TotalCharges']].corr().iloc[0, 1]
    
    # Revenue lost to churn
    churned_revenue = df_raw[df_raw['Churn'] == 'Yes']['TotalCharges'].sum()
    total_revenue = df_raw['TotalCharges'].sum()
    revenue_loss_percentage = (churned_revenue / total_revenue) * 100
    
    return {
        "total_revenue": round(total_revenue, 2),
        "churned_revenue": round(churned_revenue, 2),
        "revenue_loss_percentage": round(revenue_loss_percentage, 2),
        "charges_correlation": round(charges_correlation, 3),
        "service_revenue": {k: {k2: round(v2, 2) for k2, v2 in v.items()} for k, v in service_revenue.items()}
    }

@app.get("/api/analytics/churn-trends")
def get_churn_trends():
    if df_raw is None:
        return {"error": "Data not loaded"}
    
    # Churn by tenure bins
    df_temp = df_raw.copy()
    df_temp['tenure_bin'] = pd.cut(df_temp['tenure'], bins=[0, 12, 24, 36, 48, 60, 100], 
                                   labels=['0-12', '13-24', '25-36', '37-48', '49-60', '60+'])
    
    churn_by_tenure = df_temp.groupby('tenure_bin')['Churn'].apply(lambda x: (x == 'Yes').sum()).reset_index()
    total_by_tenure = df_temp.groupby('tenure_bin').size().reset_index(name='total')
    
    # Churn by monthly charges quartiles
    df_temp['charges_quartile'] = pd.qcut(df_temp['MonthlyCharges'], q=4, labels=['Q1', 'Q2', 'Q3', 'Q4'])
    churn_by_charges = df_temp.groupby('charges_quartile')['Churn'].apply(lambda x: (x == 'Yes').sum()).reset_index()
    
    return {
        "churn_by_tenure": {
            "labels": churn_by_tenure['tenure_bin'].astype(str).tolist(),
            "churn_counts": churn_by_tenure['Churn'].tolist(),
            "total_counts": total_by_tenure['total'].tolist()
        },
        "churn_by_charges": {
            "labels": churn_by_charges['charges_quartile'].astype(str).tolist(),
            "churn_counts": churn_by_charges['Churn'].tolist()
        }
    }

@app.get("/api/analytics/service-usage")
def get_service_usage():
    if df_raw is None:
        return {"error": "Data not loaded"}
    
    # Service adoption rates
    services = ['PhoneService', 'MultipleLines', 'OnlineSecurity', 'OnlineBackup', 
                'DeviceProtection', 'TechSupport', 'StreamingTV', 'StreamingMovies']
    
    service_stats = {}
    for service in services:
        if service in df_raw.columns:
            total_count = len(df_raw)
            yes_count = len(df_raw[df_raw[service] == 'Yes'])
            adoption_rate = (yes_count / total_count) * 100
            
            # Churn rate for users with this service
            service_users = df_raw[df_raw[service] == 'Yes']
            if len(service_users) > 0:
                service_churn_rate = (len(service_users[service_users['Churn'] == 'Yes']) / len(service_users)) * 100
            else:
                service_churn_rate = 0
                
            service_stats[service] = {
                "adoption_rate": round(adoption_rate, 2),
                "churn_rate": round(service_churn_rate, 2),
                "user_count": yes_count
            }
    
    return service_stats

@app.get("/api/analytics/demographics")
def get_demographics():
    if df_raw is None:
        return {"error": "Data not loaded"}
    
    # Gender distribution
    gender_dist = df_raw['gender'].value_counts().to_dict()
    
    # Senior citizen analysis
    senior_analysis = df_raw.groupby('SeniorCitizen').agg({
        'customerID': 'count',
        'Churn': lambda x: (x == 'Yes').sum(),
        'MonthlyCharges': 'mean'
    }).reset_index()
    
    # Partner and dependents impact
    family_analysis = df_raw.groupby(['Partner', 'Dependents']).agg({
        'customerID': 'count',
        'Churn': lambda x: (x == 'Yes').sum()
    }).reset_index()
    family_analysis['churn_rate'] = (family_analysis['Churn'] / family_analysis['customerID']) * 100
    
    return {
        "gender_distribution": gender_dist,
        "senior_citizen_analysis": {
            "labels": ["Non-Senior", "Senior"],
            "customer_counts": senior_analysis['customerID'].tolist(),
            "churn_counts": senior_analysis['Churn'].tolist(),
            "avg_monthly_charges": [round(x, 2) for x in senior_analysis['MonthlyCharges'].tolist()]
        },
        "family_analysis": {
            "categories": [f"Partner: {row['Partner']}, Dependents: {row['Dependents']}" 
                          for _, row in family_analysis.iterrows()],
            "customer_counts": family_analysis['customerID'].tolist(),
            "churn_rates": [round(x, 2) for x in family_analysis['churn_rate'].tolist()]
        }
    }

@app.get("/api/customers")
def get_customers(skip: int = 0, limit: int = 100):
    if df_raw is None:
        return {"error": "Data not loaded"}
    
    # Paginated customer list
    customers_subset = df_raw.iloc[skip:skip+limit].copy()
    
    # Convert to records for JSON serialization
    customers_list = []
    for _, row in customers_subset.iterrows():
        customer = {
            "customerID": row['customerID'],
            "gender": row['gender'],
            "SeniorCitizen": bool(row['SeniorCitizen']),
            "Partner": row['Partner'],
            "Dependents": row['Dependents'],
            "tenure": int(row['tenure']),
            "PhoneService": row['PhoneService'],
            "InternetService": row['InternetService'],
            "Contract": row['Contract'],
            "PaymentMethod": row['PaymentMethod'],
            "MonthlyCharges": round(float(row['MonthlyCharges']), 2),
            "TotalCharges": round(float(row['TotalCharges']), 2),
            "Churn": row['Churn']
        }
        customers_list.append(customer)
    
    return {
        "customers": customers_list,
        "total_count": len(df_raw),
        "returned_count": len(customers_list),
        "skip": skip,
        "limit": limit
    }

@app.get("/api/customers/{customer_id}")
def get_customer_details(customer_id: str):
    if df_raw is None:
        return {"error": "Data not loaded"}
    
    customer = df_raw[df_raw['customerID'] == customer_id]
    
    if customer.empty:
        return {"error": "Customer not found"}
    
    customer_data = customer.iloc[0].to_dict()
    
    # Convert numpy types to Python types for JSON serialization
    for key, value in customer_data.items():
        if isinstance(value, (np.integer, np.int64)):
            customer_data[key] = int(value)
        elif isinstance(value, (np.floating, np.float64)):
            customer_data[key] = float(value)
    
    return {"customer": customer_data}

@app.get("/api/analytics/predictions-summary")
def get_predictions_summary():
    if df_raw is None or model is None:
        return {"error": "Data or model not loaded"}
    
    # This would be enhanced in a real system to track actual predictions made
    # For now, we'll provide analysis of the whole dataset
    
    # High-risk customers (simplified analysis)
    high_risk_customers = df_raw[
        (df_raw['Contract'] == 'Month-to-month') & 
        (df_raw['PaymentMethod'] == 'Electronic check') &
        (df_raw['tenure'] <= 12)
    ]
    
    # Feature importance (simplified)
    risk_factors = {
        "Month-to-month contract": len(df_raw[df_raw['Contract'] == 'Month-to-month']),
        "Electronic check payment": len(df_raw[df_raw['PaymentMethod'] == 'Electronic check']),
        "New customers (≤12 months)": len(df_raw[df_raw['tenure'] <= 12]),
        "Senior citizens": len(df_raw[df_raw['SeniorCitizen'] == 1]),
        "No internet service": len(df_raw[df_raw['InternetService'] == 'No'])
    }
    
    return {
        "high_risk_customers_count": len(high_risk_customers),
        "total_customers": len(df_raw),
        "high_risk_percentage": round((len(high_risk_customers) / len(df_raw)) * 100, 2),
        "risk_factors": risk_factors
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
