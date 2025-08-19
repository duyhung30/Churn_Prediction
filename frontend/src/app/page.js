'use client';

import Link from 'next/link';
import { ChartBarIcon, ClipboardDocumentCheckIcon, CogIcon, SparklesIcon, EyeIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
      <div className="text-center max-w-6xl mx-auto px-4">
        <div className="mb-12">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Customer Churn
            <span className="block text-blue-400">Analytics Platform</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Leverage advanced machine learning to predict customer churn and gain deep insights 
            into your customer behavior patterns with comprehensive analytics dashboards.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <Link 
            href="/predict" 
            className="group bg-gray-800 p-8 rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-700 hover:border-blue-500 hover:bg-gray-750"
          >
            <div className="text-blue-400 mb-6 group-hover:scale-110 transition-transform duration-300">
              <ClipboardDocumentCheckIcon className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-4">
              AI Predictions
            </h3>
            <p className="text-gray-300 leading-relaxed">
              Input customer data and get instant churn predictions with confidence scores 
              powered by advanced machine learning algorithms
            </p>
          </Link>

          <Link 
            href="/dashboard" 
            className="group bg-gray-800 p-8 rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-700 hover:border-blue-500 hover:bg-gray-750"
          >
            <div className="text-blue-400 mb-6 group-hover:scale-110 transition-transform duration-300">
              <ChartBarIcon className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-4">
              Advanced Analytics
            </h3>
            <p className="text-gray-300 leading-relaxed">
              Explore comprehensive interactive dashboards with detailed churn analytics, 
              trends, and business intelligence insights
            </p>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          <div className="flex flex-col items-center gap-3 bg-gradient-to-br from-blue-900/20 to-blue-800/20 p-6 rounded-lg border border-blue-800/30">
            <SparklesIcon className="h-8 w-8 text-blue-400" />
            <span className="text-sm text-blue-300 font-medium">ML Powered</span>
          </div>
          <div className="flex flex-col items-center gap-3 bg-gradient-to-br from-green-900/20 to-green-800/20 p-6 rounded-lg border border-green-800/30">
            <ArrowTrendingUpIcon className="h-8 w-8 text-green-400" />
            <span className="text-sm text-green-300 font-medium">Real-time Analytics</span>
          </div>
          <div className="flex flex-col items-center gap-3 bg-gradient-to-br from-purple-900/20 to-purple-800/20 p-6 rounded-lg border border-purple-800/30">
            <EyeIcon className="h-8 w-8 text-purple-400" />
            <span className="text-sm text-purple-300 font-medium">Deep Insights</span>
          </div>
          <div className="flex flex-col items-center gap-3 bg-gradient-to-br from-orange-900/20 to-orange-800/20 p-6 rounded-lg border border-orange-800/30">
            <CogIcon className="h-8 w-8 text-orange-400" />
            <span className="text-sm text-orange-300 font-medium">FastAPI Backend</span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 p-8 rounded-lg border border-blue-800/30">
          <h2 className="text-2xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-gray-300 mb-6">
            Start predicting customer churn today and unlock valuable insights from your data
          </p>
          <div className="flex gap-4 justify-center">
            <Link 
              href="/predict"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              Start Predicting
            </Link>
            <Link 
              href="/dashboard"
              className="bg-gray-700 hover:bg-gray-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              View Analytics
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
