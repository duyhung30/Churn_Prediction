'use client';

import React, { useState } from 'react';
import axios from 'axios';
import { ClipboardDocumentCheckIcon, ExclamationCircleIcon, CheckCircleIcon, CpuChipIcon } from '@heroicons/react/24/outline';

const API_BASE_URL = 'http://127.0.0.1:8000';

export const dynamic = 'force-dynamic';

const initialFormData = {
  gender: 'Female',
  SeniorCitizen: 0,
  Partner: 'Yes',
  Dependents: 'No',
  tenure: 1,
  PhoneService: 'No',
  MultipleLines: 'No phone service',
  InternetService: 'DSL',
  OnlineSecurity: 'No',
  OnlineBackup: 'Yes',
  DeviceProtection: 'No',
  TechSupport: 'No',
  StreamingTV: 'No',
  StreamingMovies: 'No',
  Contract: 'Month-to-month',
  PaperlessBilling: 'Yes',
  PaymentMethod: 'Electronic check',
  MonthlyCharges: 29.85,
  TotalCharges: 29.85,
};

const PredictionPage = () => {
  const [formData, setFormData] = useState(initialFormData);
  const [predictionResult, setPredictionResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'number' ? (value === '' ? '' : parseFloat(value)) : value;
    setFormData({ ...formData, [name]: finalValue });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setPredictionResult(null);

    if (formData.tenure === '' || formData.MonthlyCharges === '' || formData.TotalCharges === '') {
      setError('Please fill in all numeric fields.');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/predict`, formData);
      if (res.data.error) {
        setError(res.data.error);
      } else {
        setPredictionResult(res.data);
      }
    } catch (err) {
      setError('Failed to get prediction. Make sure the backend server is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = "mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-100 hover:border-gray-500 transition-colors";
  const labelClasses = "block text-sm font-medium text-gray-300 mb-1";

  const renderSelect = (name, label, options) => (
    <div>
      <label htmlFor={name} className={labelClasses}>{label}</label>
      <select id={name} name={name} value={formData[name]} onChange={handleChange} className={inputClasses}>
        {options.map(opt => <option key={opt.toString()} value={opt}>{opt.toString()}</option>)}
      </select>
    </div>
  );

  const renderInput = (name, label, type = 'number') => (
    <div>
      <label htmlFor={name} className={labelClasses}>{label}</label>
      <input 
        type={type} 
        id={name} 
        name={name} 
        value={formData[name]} 
        onChange={handleChange} 
        className={inputClasses} 
        step={type === 'number' ? 'any' : undefined} 
      />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <CpuChipIcon className="h-8 w-8 text-blue-400" />
          AI Customer Churn Prediction
        </h1>
        <p className="mt-2 text-gray-300">
          Enter customer information to predict churn probability using machine learning
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
            <h2 className="text-xl font-semibold mb-6 text-gray-200 flex items-center gap-2">
              <ClipboardDocumentCheckIcon className="h-5 w-5 text-blue-400" />
              Customer Information
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {renderSelect('gender', 'Gender', ['Male', 'Female'])}
              {renderSelect('SeniorCitizen', 'Senior Citizen', [0, 1])}
              {renderSelect('Partner', 'Partner', ['Yes', 'No'])}
              {renderSelect('Dependents', 'Dependents', ['Yes', 'No'])}
              {renderInput('tenure', 'Tenure (Months)')}
              {renderSelect('PhoneService', 'Phone Service', ['Yes', 'No'])}
              {renderSelect('MultipleLines', 'Multiple Lines', ['Yes', 'No', 'No phone service'])}
              {renderSelect('InternetService', 'Internet Service', ['DSL', 'Fiber optic', 'No'])}
              {renderSelect('OnlineSecurity', 'Online Security', ['Yes', 'No', 'No internet service'])}
              {renderSelect('OnlineBackup', 'Online Backup', ['Yes', 'No', 'No internet service'])}
              {renderSelect('DeviceProtection', 'Device Protection', ['Yes', 'No', 'No internet service'])}
              {renderSelect('TechSupport', 'Tech Support', ['Yes', 'No', 'No internet service'])}
              {renderSelect('StreamingTV', 'Streaming TV', ['Yes', 'No', 'No internet service'])}
              {renderSelect('StreamingMovies', 'Streaming Movies', ['Yes', 'No', 'No internet service'])}
              {renderSelect('Contract', 'Contract', ['Month-to-month', 'One year', 'Two year'])}
              {renderSelect('PaperlessBilling', 'Paperless Billing', ['Yes', 'No'])}
              {renderSelect('PaymentMethod', 'Payment Method', ['Electronic check', 'Mailed check', 'Bank transfer (automatic)', 'Credit card (automatic)'])}
              {renderInput('MonthlyCharges', 'Monthly Charges ($)')}
              {renderInput('TotalCharges', 'Total Charges ($)')}
            </div>
            
            <div className="mt-6">
              <button 
                type="submit" 
                disabled={loading} 
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-3 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-800 transition-colors font-medium"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Analyzing...
                  </div>
                ) : (
                  'Predict Churn Risk'
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700 sticky top-24">
            <h2 className="text-xl font-semibold mb-4 text-gray-200">Prediction Result</h2>
            
            {error && (
              <div className="flex items-center gap-2 text-red-400 bg-red-900/20 p-4 rounded-md mb-4 border border-red-800">
                <ExclamationCircleIcon className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}
            
            {predictionResult && (
              <div className={`p-6 rounded-md border ${predictionResult.prediction === 'Yes' ? 'bg-red-900/20 border-red-800' : 'bg-green-900/20 border-green-800'}`}>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-3">
                    {predictionResult.prediction === 'Yes' ? (
                      <ExclamationCircleIcon className="h-8 w-8 text-red-400" />
                    ) : (
                      <CheckCircleIcon className="h-8 w-8 text-green-400" />
                    )}
                  </div>
                  
                  <p className="text-lg font-medium text-gray-400 mb-2">Churn Prediction</p>
                  <p className={`text-4xl font-bold mb-4 ${predictionResult.prediction === 'Yes' ? 'text-red-400' : 'text-green-400'}`}>
                    {predictionResult.prediction}
                  </p>
                  
                  <div className="bg-gray-700 p-4 rounded-md">
                    <p className="text-sm text-gray-400 mb-1">Risk Probability</p>
                    <p className="text-2xl font-semibold text-gray-200">
                      {(parseFloat(predictionResult.probability_of_churn) * 100).toFixed(1)}%
                    </p>
                    <div className="w-full bg-gray-600 rounded-full h-2 mt-2">
                      <div 
                        className={`h-2 rounded-full ${predictionResult.prediction === 'Yes' ? 'bg-red-500' : 'bg-green-500'}`}
                        style={{ width: `${(parseFloat(predictionResult.probability_of_churn) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {!predictionResult && !error && !loading && (
              <div className="text-center py-8 text-gray-500">
                <CpuChipIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Submit the form to get AI prediction</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionPage;