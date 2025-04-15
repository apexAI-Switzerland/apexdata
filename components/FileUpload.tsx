'use client';

import { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, X, Loader2 } from 'lucide-react';

type AnalysisResult = {
  fileName: string;
  analysis: {
    dataQuality: string;
    insights: string;
    improvements: string;
    recommendations: string;
  };
};

export function FileUpload() {
  const [mounted, setMounted] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles]);
    setError(null);
  }, []);

  const removeFile = (fileToRemove: File) => {
    setFiles(files.filter(file => file !== fileToRemove));
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/pdf': ['.pdf'],
      'application/json': ['.json'],
      'text/plain': ['.txt'],
    },
    maxSize: 10485760, // 10MB
  });

  const handleAnalysis = async () => {
    if (!files.length) return;

    setIsAnalyzing(true);
    setError(null);

    const formData = new FormData();
    files.forEach(file => formData.append('files', file));

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Analysis failed. Please try again.');
      }

      const data = await response.json();
      setResults(data.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-colors duration-200 ease-in-out
          ${isDragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
          }
        `}
      >
        <input {...getInputProps()} />
        <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-gray-600">
          {isDragActive
            ? 'Drop the files here...'
            : 'Drag and drop files here, or click to select files'}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Supported formats: CSV, XLS, XLSX, PDF, JSON, TXT (Max 10MB)
        </p>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-semibold text-gray-700 mb-3">Selected Files</h3>
          <ul className="space-y-2">
            {files.map((file, index) => (
              <li 
                key={`${file.name}-${index}`}
                className="flex items-center justify-between p-2 bg-gray-50 rounded"
              >
                <div className="flex items-center space-x-2">
                  <File className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">{file.name}</span>
                </div>
                <button
                  onClick={() => removeFile(file)}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <X className="h-4 w-4 text-gray-500" />
                </button>
              </li>
            ))}
          </ul>

          {/* Analysis Button */}
          <button
            onClick={handleAnalysis}
            disabled={isAnalyzing}
            className={`
              mt-4 w-full px-4 py-2 rounded-md text-white
              transition-colors duration-200
              ${isAnalyzing
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
              }
            `}
          >
            {isAnalyzing ? (
              <span className="flex items-center justify-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing...</span>
              </span>
            ) : (
              'Analyze Files'
            )}
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Results Section */}
      {results.length > 0 && (
        <div className="bg-white rounded-lg shadow p-4 space-y-4">
          <h3 className="font-semibold text-gray-700">Analysis Results</h3>
          {results.map((result, index) => (
            <div key={index} className="border rounded p-4">
              <h4 className="font-medium text-gray-700 mb-2">{result.fileName}</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">Data Quality: </span>
                  <p className="text-gray-600">{result.analysis.dataQuality}</p>
                </div>
                <div>
                  <span className="font-medium">Key Insights: </span>
                  <p className="text-gray-600">{result.analysis.insights}</p>
                </div>
                <div>
                  <span className="font-medium">Improvements: </span>
                  <p className="text-gray-600">{result.analysis.improvements}</p>
                </div>
                <div>
                  <span className="font-medium">Recommendations: </span>
                  <p className="text-gray-600">{result.analysis.recommendations}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
