'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChartBarIcon, ClipboardDocumentCheckIcon, CpuChipIcon, UsersIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline';

const Navbar = () => {
  const pathname = usePathname();

  const getLinkClass = (path) => {
    return pathname === path
      ? 'text-blue-400 border-b-2 border-blue-400 font-semibold'
      : 'text-gray-300 hover:text-blue-400 transition-colors';
  };

  return (
    <nav className="bg-gray-800 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="font-bold text-xl text-white flex items-center gap-2">
              <CpuChipIcon className="h-6 w-6 text-blue-400" />
              ChurnPredict Analytics
            </Link>
          </div>
          
          <div className="flex items-center space-x-6">
            <Link 
              href="/predict" 
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${getLinkClass('/predict')}`}
            >
              <ClipboardDocumentCheckIcon className="h-4 w-4" />
              Prediction
            </Link>
            
            <Link 
              href="/dashboard" 
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${getLinkClass('/dashboard')}`}
            >
              <ChartBarIcon className="h-4 w-4" />
              Analytics
            </Link>

            <Link 
              href="/customers" 
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${getLinkClass('/customers')}`}
            >
              <UsersIcon className="h-4 w-4" />
              Customers
            </Link>

            <Link 
              href="/reports" 
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${getLinkClass('/reports')}`}
            >
              <DocumentArrowDownIcon className="h-4 w-4" />
              Reports
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;