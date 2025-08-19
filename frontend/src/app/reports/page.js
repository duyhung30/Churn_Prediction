'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  DocumentArrowDownIcon, 
  ChartBarIcon, 
  ExclamationCircleIcon,
  CalendarIcon,
  DocumentTextIcon,
  TableCellsIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';

const API_BASE_URL = 'http://127.0.0.1:8000';

export const dynamic = 'force-dynamic';

const ReportsPage = () => {
  const [kpiData, setKpiData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [customerSegments, setCustomerSegments] = useState(null);
  const [demographics, setDemographics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exportLoading, setExportLoading] = useState(false);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      
      const [kpiRes, revenueRes, segmentsRes, demographicsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/analytics/kpi`),
        axios.get(`${API_BASE_URL}/api/analytics/revenue-analysis`),
        axios.get(`${API_BASE_URL}/api/analytics/customer-segments`),
        axios.get(`${API_BASE_URL}/api/analytics/demographics`)
      ]);

      setKpiData(kpiRes.data);
      setRevenueData(revenueRes.data);
      setCustomerSegments(segmentsRes.data);
      setDemographics(demographicsRes.data);

    } catch (err) {
      setError('Failed to fetch report data. Make sure the backend server is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = (data, filename) => {
    setExportLoading(true);
    
    try {
      let csvContent = '';
      
      if (filename === 'kpi_summary') {
        csvContent = 'Metric,Value\n';
        csvContent += `Total Customers,${data.total_customers}\n`;
        csvContent += `Active Customers,${data.active_customers}\n`;
        csvContent += `Churned Customers,${data.churned_customers}\n`;
        csvContent += `Churn Rate,${data.churn_rate}%\n`;
        csvContent += `Retention Rate,${data.retention_rate}%\n`;
        csvContent += `Average Monthly Charges,$${data.avg_monthly_charges}\n`;
        csvContent += `Average Total Charges,$${data.avg_total_charges}\n`;
      } else if (filename === 'customer_segments') {
        csvContent = 'Segment,Customer Count,Avg Monthly Charges,Avg Total Charges,Churn Rate\n';
        data.segments.forEach((segment, index) => {
          csvContent += `${segment},${data.customer_counts[index]},${data.avg_monthly_charges[index]},${data.avg_total_charges[index]},${data.churn_rates[index]}%\n`;
        });
      } else if (filename === 'revenue_analysis') {
        csvContent = 'Metric,Value\n';
        csvContent += `Total Revenue,$${data.total_revenue}\n`;
        csvContent += `Churned Revenue,$${data.churned_revenue}\n`;
        csvContent += `Revenue Loss Percentage,${data.revenue_loss_percentage}%\n`;
        csvContent += `Charges Correlation,${data.charges_correlation}\n`;
      } else if (filename === 'demographics') {
        csvContent = 'Category,Metric,Value\n';
        Object.entries(data.gender_distribution).forEach(([gender, count]) => {
          csvContent += `Gender,${gender},${count}\n`;
        });
        
        data.senior_citizen_analysis.labels.forEach((label, index) => {
          csvContent += `Senior Analysis,${label} Customer Count,${data.senior_citizen_analysis.customer_counts[index]}\n`;
          csvContent += `Senior Analysis,${label} Churn Count,${data.senior_citizen_analysis.churn_counts[index]}\n`;
          csvContent += `Senior Analysis,${label} Avg Monthly Charges,$${data.senior_citizen_analysis.avg_monthly_charges[index]}\n`;
        });
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExportLoading(false);
    }
  };

  const exportToJSON = (data, filename) => {
    setExportLoading(true);
    
    try {
      const jsonContent = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.json`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExportLoading(false);
    }
  };

  const generateFullReport = () => {
    setExportLoading(true);
    
    try {
      const reportData = {
        generated_at: new Date().toISOString(),
        kpi_metrics: kpiData,
        revenue_analysis: revenueData,
        customer_segments: customerSegments,
        demographics: demographics
      };

      const reportContent = `
CUSTOMER CHURN ANALYSIS REPORT
Generated: ${new Date().toLocaleString()}

==========================================
KEY PERFORMANCE INDICATORS
==========================================
Total Customers: ${kpiData?.total_customers?.toLocaleString() || 'N/A'}
Active Customers: ${kpiData?.active_customers?.toLocaleString() || 'N/A'}
Churned Customers: ${kpiData?.churned_customers?.toLocaleString() || 'N/A'}
Churn Rate: ${kpiData?.churn_rate || 'N/A'}%
Retention Rate: ${kpiData?.retention_rate || 'N/A'}%
Average Monthly Charges: $${kpiData?.avg_monthly_charges || 'N/A'}
Average Total Charges: $${kpiData?.avg_total_charges || 'N/A'}

==========================================
REVENUE ANALYSIS
==========================================
Total Revenue: $${revenueData?.total_revenue?.toLocaleString() || 'N/A'}
Revenue Lost to Churn: $${revenueData?.churned_revenue?.toLocaleString() || 'N/A'}
Revenue Loss Percentage: ${revenueData?.revenue_loss_percentage || 'N/A'}%
Monthly vs Total Charges Correlation: ${revenueData?.charges_correlation || 'N/A'}

==========================================
CUSTOMER SEGMENTS
==========================================
${customerSegments?.segments?.map((segment, index) => `
${segment}:
  - Customer Count: ${customerSegments.customer_counts[index]}
  - Avg Monthly Charges: $${customerSegments.avg_monthly_charges[index]}
  - Avg Total Charges: $${customerSegments.avg_total_charges[index]}
  - Churn Rate: ${customerSegments.churn_rates[index]}%
`).join('') || 'No segment data available'}

==========================================
DEMOGRAPHICS
==========================================
Gender Distribution:
${Object.entries(demographics?.gender_distribution || {}).map(([gender, count]) => `  - ${gender}: ${count}`).join('\n')}

Senior Citizen Analysis:
${demographics?.senior_citizen_analysis?.labels?.map((label, index) => `
  ${label}:
    - Customer Count: ${demographics.senior_citizen_analysis.customer_counts[index]}
    - Churn Count: ${demographics.senior_citizen_analysis.churn_counts[index]}
    - Avg Monthly Charges: $${demographics.senior_citizen_analysis.avg_monthly_charges[index]}
`).join('') || 'No senior citizen data available'}

==========================================
END OF REPORT
==========================================
      `;

      const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `full_churn_analysis_report_${new Date().toISOString().split('T')[0]}.txt`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Also export JSON version
      setTimeout(() => {
        exportToJSON(reportData, 'full_churn_analysis_report');
      }, 1000);

    } catch (err) {
      console.error('Report generation failed:', err);
    } finally {
      setExportLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <DocumentArrowDownIcon className="h-8 w-8 text-blue-400" />
            Reports & Export
          </h1>
        </div>
        <div className="text-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading report data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <DocumentArrowDownIcon className="h-8 w-8 text-blue-400" />
            Reports & Export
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

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white flex items-center gap-3">
          <DocumentArrowDownIcon className="h-10 w-10 text-blue-400" />
          Reports & Export
        </h1>
        <p className="mt-2 text-gray-300 text-lg">
          Generate and download comprehensive analytics reports
        </p>
      </div>

      {/* Report Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <CalendarIcon className="h-8 w-8 text-blue-400 mb-3" />
          <h3 className="text-lg font-semibold text-gray-200 mb-2">Report Date</h3>
          <p className="text-gray-300">{new Date().toLocaleDateString()}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <ChartBarIcon className="h-8 w-8 text-green-400 mb-3" />
          <h3 className="text-lg font-semibold text-gray-200 mb-2">Data Sources</h3>
          <p className="text-gray-300">Analytics API, Customer DB</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <DocumentTextIcon className="h-8 w-8 text-purple-400 mb-3" />
          <h3 className="text-lg font-semibold text-gray-200 mb-2">Export Formats</h3>
          <p className="text-gray-300">CSV, JSON, TXT</p>
        </div>
      </div>

      {/* Individual Report Sections */}
      <div className="space-y-6">
        {/* KPI Report */}
        {kpiData && (
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-200 mb-2">Key Performance Indicators</h2>
                <p className="text-gray-400">Overview of critical business metrics</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => exportToCSV(kpiData, 'kpi_summary')}
                  disabled={exportLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <TableCellsIcon className="h-4 w-4" />
                  CSV
                </button>
                <button
                  onClick={() => exportToJSON(kpiData, 'kpi_summary')}
                  disabled={exportLoading}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <DocumentTextIcon className="h-4 w-4" />
                  JSON
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-700/50 p-3 rounded">
                <p className="text-gray-400 text-sm">Total Customers</p>
                <p className="text-xl font-bold text-white">{kpiData.total_customers.toLocaleString()}</p>
              </div>
              <div className="bg-gray-700/50 p-3 rounded">
                <p className="text-gray-400 text-sm">Churn Rate</p>
                <p className="text-xl font-bold text-red-400">{kpiData.churn_rate}%</p>
              </div>
              <div className="bg-gray-700/50 p-3 rounded">
                <p className="text-gray-400 text-sm">Retention Rate</p>
                <p className="text-xl font-bold text-green-400">{kpiData.retention_rate}%</p>
              </div>
              <div className="bg-gray-700/50 p-3 rounded">
                <p className="text-gray-400 text-sm">Avg Monthly Revenue</p>
                <p className="text-xl font-bold text-blue-400">${kpiData.avg_monthly_charges}</p>
              </div>
            </div>
          </div>
        )}

        {/* Customer Segments Report */}
        {customerSegments && (
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-200 mb-2">Customer Segments Analysis</h2>
                <p className="text-gray-400">Breakdown by customer tenure groups</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => exportToCSV(customerSegments, 'customer_segments')}
                  disabled={exportLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <TableCellsIcon className="h-4 w-4" />
                  CSV
                </button>
                <button
                  onClick={() => exportToJSON(customerSegments, 'customer_segments')}
                  disabled={exportLoading}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <DocumentTextIcon className="h-4 w-4" />
                  JSON
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left p-2 text-gray-300">Segment</th>
                    <th className="text-left p-2 text-gray-300">Customers</th>
                    <th className="text-left p-2 text-gray-300">Avg Monthly</th>
                    <th className="text-left p-2 text-gray-300">Churn Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {customerSegments.segments.map((segment, index) => (
                    <tr key={segment} className="border-b border-gray-700/50">
                      <td className="p-2 text-gray-200">{segment}</td>
                      <td className="p-2 text-gray-300">{customerSegments.customer_counts[index]}</td>
                      <td className="p-2 text-gray-300">${customerSegments.avg_monthly_charges[index]}</td>
                      <td className="p-2 text-gray-300">{customerSegments.churn_rates[index]}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Revenue Analysis Report */}
        {revenueData && (
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-200 mb-2">Revenue Analysis</h2>
                <p className="text-gray-400">Financial impact and revenue metrics</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => exportToCSV(revenueData, 'revenue_analysis')}
                  disabled={exportLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <TableCellsIcon className="h-4 w-4" />
                  CSV
                </button>
                <button
                  onClick={() => exportToJSON(revenueData, 'revenue_analysis')}
                  disabled={exportLoading}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <DocumentTextIcon className="h-4 w-4" />
                  JSON
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-700/50 p-4 rounded">
                <p className="text-gray-400 text-sm">Total Revenue</p>
                <p className="text-2xl font-bold text-green-400">${revenueData.total_revenue.toLocaleString()}</p>
              </div>
              <div className="bg-gray-700/50 p-4 rounded">
                <p className="text-gray-400 text-sm">Revenue Lost</p>
                <p className="text-2xl font-bold text-red-400">${revenueData.churned_revenue.toLocaleString()}</p>
              </div>
              <div className="bg-gray-700/50 p-4 rounded">
                <p className="text-gray-400 text-sm">Loss Percentage</p>
                <p className="text-2xl font-bold text-yellow-400">{revenueData.revenue_loss_percentage}%</p>
              </div>
            </div>
          </div>
        )}

        {/* Demographics Report */}
        {demographics && (
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-200 mb-2">Demographics Analysis</h2>
                <p className="text-gray-400">Customer demographic breakdown and insights</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => exportToCSV(demographics, 'demographics')}
                  disabled={exportLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <TableCellsIcon className="h-4 w-4" />
                  CSV
                </button>
                <button
                  onClick={() => exportToJSON(demographics, 'demographics')}
                  disabled={exportLoading}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <DocumentTextIcon className="h-4 w-4" />
                  JSON
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-gray-200 mb-3">Gender Distribution</h3>
                <div className="space-y-2">
                  {Object.entries(demographics.gender_distribution).map(([gender, count]) => (
                    <div key={gender} className="flex justify-between bg-gray-700/50 p-2 rounded">
                      <span className="text-gray-300">{gender}</span>
                      <span className="text-white font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-200 mb-3">Senior Citizen Analysis</h3>
                <div className="space-y-2">
                  {demographics.senior_citizen_analysis.labels.map((label, index) => (
                    <div key={label} className="bg-gray-700/50 p-2 rounded">
                      <div className="flex justify-between">
                        <span className="text-gray-300">{label}</span>
                        <span className="text-white font-medium">
                          {demographics.senior_citizen_analysis.customer_counts[index]} customers
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Full Report Export */}
      <div className="bg-gradient-to-r from-blue-900/40 to-purple-900/40 p-6 rounded-lg border border-blue-800/50">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-semibold text-white mb-2">Complete Analytics Report</h2>
            <p className="text-blue-200">Download a comprehensive report containing all analytics data</p>
          </div>
          <button
            onClick={generateFullReport}
            disabled={exportLoading}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 flex items-center gap-2 text-lg font-medium"
          >
            <ArrowDownTrayIcon className="h-5 w-5" />
            {exportLoading ? 'Generating...' : 'Download Full Report'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;