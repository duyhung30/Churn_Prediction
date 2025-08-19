'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar, Pie, Line, Doughnut, Radar } from 'react-chartjs-2';
import { 
  ChartBarIcon, 
  ExclamationCircleIcon, 
  ArrowTrendingUpIcon, 
  UsersIcon, 
  CurrencyDollarIcon, 
  ClockIcon
} from '@heroicons/react/24/outline';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
  RadialLinearScale
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
  RadialLinearScale
);

const API_BASE_URL = 'http://127.0.0.1:8000';

export const dynamic = 'force-dynamic';

const DashboardPage = () => {
  // Original data states
  const [churnDistData, setChurnDistData] = useState(null);
  const [churnByContractData, setChurnByContractData] = useState(null);
  const [churnByPaymentData, setChurnByPaymentData] = useState(null);
  
  // New analytics data states
  const [kpiData, setKpiData] = useState(null);
  const [customerSegments, setCustomerSegments] = useState(null);
  const [revenueAnalysis, setRevenueAnalysis] = useState(null);
  const [churnTrends, setChurnTrends] = useState(null);
  const [serviceUsage, setServiceUsage] = useState(null);
  const [demographics, setDemographics] = useState(null);
  const [predictionsData, setPredictionsData] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Dark theme chart options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { 
          color: '#E5E7EB',
          padding: 20,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        titleColor: '#E5E7EB',
        bodyColor: '#E5E7EB',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: '#374151',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        stacked: true,
        ticks: { color: '#E5E7EB' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' }
      },
      y: {
        stacked: true,
        ticks: { color: '#E5E7EB' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' }
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { 
          color: '#E5E7EB',
          padding: 20,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        titleColor: '#E5E7EB',
        bodyColor: '#E5E7EB',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: '#374151',
        borderWidth: 1
      }
    }
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { 
          color: '#E5E7EB',
          padding: 20,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        titleColor: '#E5E7EB',
        bodyColor: '#E5E7EB',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: '#374151',
        borderWidth: 1
      }
    },
    scales: {
      r: {
        angleLines: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        pointLabels: {
          color: '#E5E7EB'
        },
        ticks: {
          color: '#E5E7EB',
          backdropColor: 'transparent'
        }
      }
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [
          distRes,
          contractRes,
          paymentRes,
          kpiRes,
          segmentsRes,
          revenueRes,
          trendsRes,
          serviceRes,
          demographicsRes,
          predictionsRes
        ] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/charts/churn-distribution`),
          axios.get(`${API_BASE_URL}/api/charts/churn-by-contract`),
          axios.get(`${API_BASE_URL}/api/charts/churn-by-payment-method`),
          axios.get(`${API_BASE_URL}/api/analytics/kpi`),
          axios.get(`${API_BASE_URL}/api/analytics/customer-segments`),
          axios.get(`${API_BASE_URL}/api/analytics/revenue-analysis`),
          axios.get(`${API_BASE_URL}/api/analytics/churn-trends`),
          axios.get(`${API_BASE_URL}/api/analytics/service-usage`),
          axios.get(`${API_BASE_URL}/api/analytics/demographics`),
          axios.get(`${API_BASE_URL}/api/analytics/predictions-summary`)
        ]);

        // Set original chart data
        setChurnDistData({
          labels: distRes.data.labels,
          datasets: [{
            label: 'Customer Distribution',
            data: distRes.data.values,
            backgroundColor: [
              'rgba(34, 197, 94, 0.8)',   // Green for No
              'rgba(239, 68, 68, 0.8)'    // Red for Yes
            ],
            borderColor: [
              'rgba(34, 197, 94, 1)',
              'rgba(239, 68, 68, 1)'
            ],
            borderWidth: 2,
          }]
        });

        setChurnByContractData({
          labels: contractRes.data.labels,
          datasets: [
            {
              label: 'Not Churned',
              data: contractRes.data.datasets[0].data,
              backgroundColor: 'rgba(34, 197, 94, 0.8)',
              borderColor: 'rgba(34, 197, 94, 1)',
              borderWidth: 1
            },
            {
              label: 'Churned',
              data: contractRes.data.datasets[1].data,
              backgroundColor: 'rgba(239, 68, 68, 0.8)',
              borderColor: 'rgba(239, 68, 68, 1)',
              borderWidth: 1
            }
          ]
        });

        setChurnByPaymentData({
          labels: paymentRes.data.labels,
          datasets: [
            {
              label: 'Not Churned',
              data: paymentRes.data.datasets[0].data,
              backgroundColor: 'rgba(34, 197, 94, 0.8)',
              borderColor: 'rgba(34, 197, 94, 1)',
              borderWidth: 1
            },
            {
              label: 'Churned',
              data: paymentRes.data.datasets[1].data,
              backgroundColor: 'rgba(239, 68, 68, 0.8)',
              borderColor: 'rgba(239, 68, 68, 1)',
              borderWidth: 1
            }
          ]
        });

        // Set new analytics data
        setKpiData(kpiRes.data);
        setCustomerSegments(segmentsRes.data);
        setRevenueAnalysis(revenueRes.data);
        setChurnTrends(trendsRes.data);
        setServiceUsage(serviceRes.data);
        setDemographics(demographicsRes.data);
        setPredictionsData(predictionsRes.data);

      } catch (err) {
        setError('Failed to fetch analytics data. Make sure the backend server is running.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <ChartBarIcon className="h-8 w-8 text-blue-400" />
            Enterprise Analytics Dashboard
          </h1>
        </div>
        <div className="text-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading comprehensive analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <ChartBarIcon className="h-8 w-8 text-blue-400" />
            Enterprise Analytics Dashboard
          </h1>
        </div>
        <div className="bg-red-900/20 border border-red-800 p-6 rounded-lg">
          <div className="flex items-center gap-3">
            <ExclamationCircleIcon className="h-6 w-6 text-red-400" />
            <p className="text-red-300">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Prepare customer segments chart data
  const segmentsChartData = customerSegments ? {
    labels: customerSegments.segments,
    datasets: [{
      label: 'Customer Count',
      data: customerSegments.customer_counts,
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(245, 101, 101, 0.8)',
        'rgba(139, 92, 246, 0.8)'
      ],
      borderColor: [
        'rgba(59, 130, 246, 1)',
        'rgba(16, 185, 129, 1)',
        'rgba(245, 101, 101, 1)',
        'rgba(139, 92, 246, 1)'
      ],
      borderWidth: 2
    }]
  } : null;

  // Prepare service usage radar chart
  const serviceUsageChartData = serviceUsage ? {
    labels: Object.keys(serviceUsage).slice(0, 6), // Take first 6 services
    datasets: [{
      label: 'Adoption Rate %',
      data: Object.values(serviceUsage).slice(0, 6).map(service => service.adoption_rate),
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      borderColor: 'rgba(59, 130, 246, 1)',
      borderWidth: 2,
      pointBackgroundColor: 'rgba(59, 130, 246, 1)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgba(59, 130, 246, 1)'
    }]
  } : null;

  // Prepare churn trends chart
  const churnTrendsChartData = churnTrends ? {
    labels: churnTrends.churn_by_tenure.labels,
    datasets: [{
      label: 'Churn Count',
      data: churnTrends.churn_by_tenure.churn_counts,
      backgroundColor: 'rgba(239, 68, 68, 0.8)',
      borderColor: 'rgba(239, 68, 68, 1)',
      borderWidth: 2
    }]
  } : null;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white flex items-center gap-3">
          <ChartBarIcon className="h-10 w-10 text-blue-400" />
          Enterprise Analytics Dashboard
        </h1>
        <p className="mt-2 text-gray-300 text-lg">
          Advanced customer churn analysis, revenue insights, and predictive analytics
        </p>
      </div>

      {/* Enhanced KPI Cards */}
      {kpiData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
          <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/40 p-6 rounded-lg border border-blue-800/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-300 text-sm font-medium">Total Customers</p>
                <p className="text-2xl font-bold text-white">{kpiData.total_customers.toLocaleString()}</p>
              </div>
              <UsersIcon className="h-8 w-8 text-blue-400" />
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-900/40 to-green-800/40 p-6 rounded-lg border border-green-800/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-300 text-sm font-medium">Active Customers</p>
                <p className="text-2xl font-bold text-white">{kpiData.active_customers.toLocaleString()}</p>
              </div>
              <UsersIcon className="h-8 w-8 text-green-400" />
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-red-900/40 to-red-800/40 p-6 rounded-lg border border-red-800/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-300 text-sm font-medium">Churned</p>
                <p className="text-2xl font-bold text-white">{kpiData.churned_customers.toLocaleString()}</p>
              </div>
              <ArrowTrendingUpIcon className="h-8 w-8 text-red-400" />
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-yellow-900/40 to-yellow-800/40 p-6 rounded-lg border border-yellow-800/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-300 text-sm font-medium">Churn Rate</p>
                <p className="text-2xl font-bold text-white">{kpiData.churn_rate}%</p>
              </div>
              <ArrowTrendingUpIcon className="h-8 w-8 text-yellow-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/40 p-6 rounded-lg border border-emerald-800/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-300 text-sm font-medium">Retention Rate</p>
                <p className="text-2xl font-bold text-white">{kpiData.retention_rate}%</p>
              </div>
              <ClockIcon className="h-8 w-8 text-emerald-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/40 p-6 rounded-lg border border-purple-800/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">Avg Monthly</p>
                <p className="text-2xl font-bold text-white">${kpiData.avg_monthly_charges}</p>
              </div>
              <CurrencyDollarIcon className="h-8 w-8 text-purple-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/40 p-6 rounded-lg border border-indigo-800/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-300 text-sm font-medium">Avg Total</p>
                <p className="text-2xl font-bold text-white">${kpiData.avg_total_charges}</p>
              </div>
              <CurrencyDollarIcon className="h-8 w-8 text-indigo-400" />
            </div>
          </div>
        </div>
      )}

      {/* Customer Segments and Service Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-gray-200 flex items-center gap-2">
            <ChartBarIcon className="h-5 w-5 text-blue-400" />
            Customer Segments by Tenure
          </h2>
          <div className="h-80">
            {segmentsChartData && (
              <Doughnut data={segmentsChartData} options={pieOptions} />
            )}
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-gray-200 flex items-center gap-2">
            <ChartBarIcon className="h-5 w-5 text-blue-400" />
            Service Adoption Rates
          </h2>
          <div className="h-80">
            {serviceUsageChartData && (
              <Radar data={serviceUsageChartData} options={radarOptions} />
            )}
          </div>
        </div>
      </div>

      {/* Revenue Analysis and Churn Trends */}
      {revenueAnalysis && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-gray-200 flex items-center gap-2">
            <CurrencyDollarIcon className="h-5 w-5 text-blue-400" />
            Revenue Analysis Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-700/50 p-4 rounded">
              <h3 className="text-lg font-medium text-gray-200 mb-2">Total Revenue</h3>
              <p className="text-3xl font-bold text-green-400">${revenueAnalysis.total_revenue.toLocaleString()}</p>
            </div>
            <div className="bg-gray-700/50 p-4 rounded">
              <h3 className="text-lg font-medium text-gray-200 mb-2">Revenue Lost to Churn</h3>
              <p className="text-3xl font-bold text-red-400">${revenueAnalysis.churned_revenue.toLocaleString()}</p>
            </div>
            <div className="bg-gray-700/50 p-4 rounded">
              <h3 className="text-lg font-medium text-gray-200 mb-2">Revenue Loss %</h3>
              <p className="text-3xl font-bold text-yellow-400">{revenueAnalysis.revenue_loss_percentage}%</p>
            </div>
          </div>
        </div>
      )}

      {/* Churn Trends */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-gray-200 flex items-center gap-2">
            <ArrowTrendingUpIcon className="h-5 w-5 text-blue-400" />
            Churn Trends by Customer Tenure
          </h2>        <div className="h-80">
          {churnTrendsChartData && (
            <Bar data={churnTrendsChartData} options={chartOptions} />
          )}
        </div>
      </div>

      {/* Original Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-gray-200 flex items-center gap-2">
            <ChartBarIcon className="h-5 w-5 text-blue-400" />
            Overall Churn Distribution
          </h2>
          <div className="h-80">
            {churnDistData && (
              <Pie data={churnDistData} options={pieOptions} />
            )}
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-gray-200 flex items-center gap-2">
            <ArrowTrendingUpIcon className="h-5 w-5 text-blue-400" />
            Churn by Contract Type
          </h2>
          <div className="h-80">
            {churnByContractData && <Bar data={churnByContractData} options={chartOptions} />}
          </div>
        </div>
      </div>

      {/* Payment Method Analysis */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
        <h2 className="text-xl font-semibold mb-4 text-gray-200 flex items-center gap-2">
          <CurrencyDollarIcon className="h-5 w-5 text-blue-400" />
          Churn Analysis by Payment Method
        </h2>
        <div className="h-96">
          {churnByPaymentData && <Bar data={churnByPaymentData} options={chartOptions} />}
        </div>
      </div>

      {/* Demographics and Predictions Panel */}
      {demographics && predictionsData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
            <h3 className="text-lg font-semibold text-gray-200 mb-4">Demographics Insights</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-md font-medium text-gray-300 mb-2">Gender Distribution</h4>
                <div className="flex gap-4">
                  {Object.entries(demographics.gender_distribution).map(([gender, count]) => (
                    <div key={gender} className="bg-gray-700/50 p-3 rounded flex-1 text-center">
                      <p className="text-gray-300 text-sm">{gender}</p>
                      <p className="text-xl font-bold text-white">{count}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-md font-medium text-gray-300 mb-2">Senior Citizens</h4>
                <div className="bg-gray-700/50 p-3 rounded">
                  <p className="text-gray-300 text-sm">Analysis shows different churn patterns between senior and non-senior customers</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
            <h3 className="text-lg font-semibold text-gray-200 mb-4">Prediction Summary</h3>
            <div className="space-y-4">
              <div className="bg-red-900/20 border border-red-800 p-4 rounded">
                <h4 className="text-md font-medium text-red-300 mb-2">High-Risk Customers</h4>
                <p className="text-2xl font-bold text-red-400">{predictionsData.high_risk_customers_count}</p>
                <p className="text-sm text-red-300">({predictionsData.high_risk_percentage}% of total)</p>
              </div>
              <div className="bg-gray-700/50 p-3 rounded">
                <h4 className="text-md font-medium text-gray-300 mb-2">Risk Factors</h4>
                <div className="space-y-2 text-sm text-gray-400">
                  {Object.entries(predictionsData.risk_factors).slice(0, 3).map(([factor, count]) => (
                    <div key={factor} className="flex justify-between">
                      <span>{factor}</span>
                      <span>{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Insights and Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-200 mb-4">Advanced Insights</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-red-400 mt-2"></div>
              <p className="text-gray-300 text-sm">
                Customer segments show varying churn patterns with tenure being a key indicator
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-400 mt-2"></div>
              <p className="text-gray-300 text-sm">
                Service adoption rates correlate with customer satisfaction and retention
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-green-400 mt-2"></div>
              <p className="text-gray-300 text-sm">
                Revenue analysis reveals significant opportunities for loss prevention
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-purple-400 mt-2"></div>
              <p className="text-gray-300 text-sm">
                Demographics influence service preferences and churn likelihood
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-200 mb-4">Strategic Recommendations</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-yellow-400 mt-2"></div>
              <p className="text-gray-300 text-sm">
                Implement proactive retention campaigns for high-risk customer segments
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-orange-400 mt-2"></div>
              <p className="text-gray-300 text-sm">
                Develop targeted service bundles based on customer tenure groups
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-cyan-400 mt-2"></div>
              <p className="text-gray-300 text-sm">
                Focus on converting month-to-month customers to longer-term contracts
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-pink-400 mt-2"></div>
              <p className="text-gray-300 text-sm">
                Enhance payment experience and offer alternative payment methods
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;