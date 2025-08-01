'use client';

import { useEffect, useState } from 'react';

interface TestResult {
  success: boolean;
  message: string;
  error?: string;
  data?: any[];
}

export default function TestDBPage() {
  const [result, setResult] = useState<TestResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await fetch('/api/test-db');
        const data = await response.json();
        setResult(data);
      } catch (error) {
        setResult({
          success: false,
          message: 'Failed to connect to the API',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      } finally {
        setIsLoading(false);
      }
    };

    testConnection();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-700">Testing database connection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-2xl p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Database Connection Test</h1>
        
        <div className={`p-4 rounded-md mb-6 ${
          result?.success ? 'bg-green-50' : 'bg-red-50'
        }`}>
          <div className="flex">
            <div className="flex-shrink-0">
              {result?.success ? (
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div className="ml-3">
              <h3 className={`text-sm font-medium ${
                result?.success ? 'text-green-800' : 'text-red-800'
              }`}>
                {result?.success ? 'Success!' : 'Error'}
              </h3>
              <div className={`mt-2 text-sm ${
                result?.success ? 'text-green-700' : 'text-red-700'
              }`}>
                <p>{result?.message}</p>
                {result?.error && (
                  <p className="mt-2 font-mono text-xs bg-black/5 p-2 rounded">
                    {result.error}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {result?.data && (
          <div className="mt-6">
            <h2 className="text-lg font-medium text-gray-900 mb-2">Sample Data</h2>
            <pre className="bg-gray-50 p-4 rounded-md overflow-x-auto text-sm">
              {JSON.stringify(result.data, null, 2)}
            </pre>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Connection Details</h3>
          <dl className="mt-2 grid grid-cols-1 gap-x-4 gap-y-2 text-sm">
            <div className="sm:col-span-1">
              <dt className="text-gray-500">Supabase URL</dt>
              <dd className="font-mono text-xs bg-gray-50 p-1 rounded">
                {process.env.NEXT_PUBLIC_SUPABASE_URL}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
