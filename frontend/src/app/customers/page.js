'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  UsersIcon, 
  MagnifyingGlassIcon, 
  ExclamationCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const API_BASE_URL = 'http://127.0.0.1:8000';

export const dynamic = 'force-dynamic';

const CustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  const customersPerPage = 20;

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const skip = (currentPage - 1) * customersPerPage;
      const response = await axios.get(`${API_BASE_URL}/api/customers?skip=${skip}&limit=${customersPerPage}`);
      setCustomers(response.data.customers || []);
      setTotalCustomers(response.data.total_count || 0);
    } catch (err) {
      setError('Failed to fetch customers. Make sure the backend server is running.');
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerDetails = async (customerId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/customers/${customerId}`);
      setSelectedCustomer(response.data.customer);
      setShowModal(true);
    } catch (err) {
      setError('Failed to fetch customer details.');
      console.error('Error fetching customer details:', err);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [currentPage]); // fetchCustomers depends on currentPage

  const filteredCustomers = customers.filter(customer =>
    customer.customerID?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.gender?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.Contract?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.PaymentMethod?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(totalCustomers / customersPerPage);

  const getChurnStatusColor = (churn) => {
    return churn === 'Yes' ? 'text-red-400 bg-red-900/20' : 'text-green-400 bg-green-900/20';
  };

  const getSeniorCitizenLabel = (isSenior) => {
    return isSenior ? 'Senior' : 'Regular';
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <UsersIcon className="h-8 w-8 text-blue-400" />
            Customer Management
          </h1>
        </div>
        <div className="text-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading customer data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <UsersIcon className="h-8 w-8 text-blue-400" />
            Customer Management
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
          <UsersIcon className="h-10 w-10 text-blue-400" />
          Customer Management
        </h1>
        <p className="mt-2 text-gray-300 text-lg">
          Browse and analyze individual customer profiles and churn risk
        </p>
      </div>

      {/* Customer Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-200 mb-2">Total Customers</h3>
          <p className="text-3xl font-bold text-blue-400">{totalCustomers.toLocaleString()}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-200 mb-2">Currently Viewing</h3>
          <p className="text-3xl font-bold text-green-400">{filteredCustomers.length}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-200 mb-2">Page</h3>
          <p className="text-3xl font-bold text-purple-400">{currentPage} of {totalPages}</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search customers by ID, gender, contract, payment method..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="text-gray-300 text-sm">
            Showing {filteredCustomers.length} of {customers.length} customers
          </div>
        </div>
      </div>

      {/* Customer Table */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Customer ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Demographics
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Tenure
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Services
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Charges
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Churn Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {filteredCustomers.map((customer) => (
                <tr key={customer.customerID} className="hover:bg-gray-700/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{customer.customerID}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">
                      <div>{customer.gender}</div>
                      <div className="text-xs text-gray-400">
                        {getSeniorCitizenLabel(customer.SeniorCitizen)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">{customer.tenure} months</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">
                      <div>{customer.InternetService}</div>
                      <div className="text-xs text-gray-400">{customer.PhoneService}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">
                      <div>${customer.MonthlyCharges}/mo</div>
                      <div className="text-xs text-gray-400">${customer.TotalCharges} total</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getChurnStatusColor(customer.Churn)}`}>
                      {customer.Churn === 'Yes' ? 'Churned' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => fetchCustomerDetails(customer.customerID)}
                      className="text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                      <EyeIcon className="h-4 w-4" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 flex items-center justify-between">
        <div className="text-sm text-gray-300">
          Page {currentPage} of {totalPages} ({totalCustomers.toLocaleString()} total customers)
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 bg-gray-700 text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 flex items-center gap-1"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Previous
          </button>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 bg-gray-700 text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 flex items-center gap-1"
          >
            Next
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Customer Detail Modal */}
      {showModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-700 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Customer Details</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-200 mb-4">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Customer ID</label>
                    <p className="text-white font-medium">{selectedCustomer.customerID}</p>
                  </div>
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Gender</label>
                    <p className="text-white font-medium">{selectedCustomer.gender}</p>
                  </div>
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Senior Citizen</label>
                    <p className="text-white font-medium">{getSeniorCitizenLabel(selectedCustomer.SeniorCitizen)}</p>
                  </div>
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Partner</label>
                    <p className="text-white font-medium">{selectedCustomer.Partner}</p>
                  </div>
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Dependents</label>
                    <p className="text-white font-medium">{selectedCustomer.Dependents}</p>
                  </div>
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Tenure</label>
                    <p className="text-white font-medium">{selectedCustomer.tenure} months</p>
                  </div>
                </div>
              </div>

              {/* Services */}
              <div>
                <h3 className="text-lg font-semibold text-gray-200 mb-4">Services</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Phone Service</label>
                    <p className="text-white font-medium">{selectedCustomer.PhoneService}</p>
                  </div>
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Internet Service</label>
                    <p className="text-white font-medium">{selectedCustomer.InternetService}</p>
                  </div>
                </div>
              </div>

              {/* Contract & Payment */}
              <div>
                <h3 className="text-lg font-semibold text-gray-200 mb-4">Contract & Payment</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Contract Type</label>
                    <p className="text-white font-medium">{selectedCustomer.Contract}</p>
                  </div>
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Payment Method</label>
                    <p className="text-white font-medium">{selectedCustomer.PaymentMethod}</p>
                  </div>
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Monthly Charges</label>
                    <p className="text-white font-medium">${selectedCustomer.MonthlyCharges}</p>
                  </div>
                  <div className="bg-gray-700/50 p-4 rounded">
                    <label className="text-sm text-gray-400">Total Charges</label>
                    <p className="text-white font-medium">${selectedCustomer.TotalCharges}</p>
                  </div>
                </div>
              </div>

              {/* Churn Status */}
              <div>
                <h3 className="text-lg font-semibold text-gray-200 mb-4">Churn Status</h3>
                <div className="bg-gray-700/50 p-4 rounded">
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getChurnStatusColor(selectedCustomer.Churn)}`}>
                    {selectedCustomer.Churn === 'Yes' ? 'Customer has Churned' : 'Active Customer'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomersPage;