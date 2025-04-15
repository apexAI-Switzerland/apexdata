import { FileUpload } from '@/components/FileUpload';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Data Insight Tool for Swiss SMEs
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Upload your business data and receive actionable insights to improve your operations.
            Our AI-powered analysis helps you understand your data quality and discover opportunities for growth.
          </p>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Upload Your Data
            </h2>
            <p className="text-gray-600">
              Supported formats: PDF, CSV, XLSX, JSON, and TXT files (max 10MB each)
            </p>
          </div>

          <FileUpload />
        </div>

        {/* Features Section */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">
              Data Quality Assessment
            </h3>
            <p className="text-gray-600">
              Get detailed insights about the quality and completeness of your business data.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">
              Actionable Insights
            </h3>
            <p className="text-gray-600">
              Receive practical recommendations tailored to Swiss business practices.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">
              Growth Opportunities
            </h3>
            <p className="text-gray-600">
              Identify potential areas for improvement and business expansion.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
