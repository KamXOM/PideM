'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface AnalysisResult {
  pideType: string;
  isQualityOk: boolean;
  issues: string[];
  confidence: number;
  explanation: string;
}

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setResult(null);
      setError(null);
      
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const analyzeImage = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const result: AnalysisResult = await response.json();
      setResult(result);
    } catch (err) {
      setError('Failed to analyze image. Please try again.');
      console.error('Analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50">
      <div className="container mx-auto px-4 py-12">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-5xl font-bold text-gray-800 mb-4 tracking-tight">
              🥖 Pide Kalite Kontrol Sistemi
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed">
              Pide fotoğrafınızı yükleyin, yapay zeka ile kalite standartlarını kontrol edin
            </p>
            <div className="w-24 h-1 bg-orange-500 mx-auto mt-6 rounded-full"></div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Upload Section */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 px-8 py-6">
              <h2 className="text-2xl font-bold text-white flex items-center">
                📸 Fotoğraf Yükleme
              </h2>
              <p className="text-orange-100 mt-2">Analiz edilecek pide fotoğrafını seçin</p>
            </div>
            
            <div className="p-8">
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Pide Fotoğrafı Seçin
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100 file:cursor-pointer cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-orange-400 transition-colors"
                  />
                </div>
              </div>

              {previewUrl && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                    👁️ Önizleme
                  </h3>
                  <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                    <div className="relative w-full max-w-lg mx-auto">
                      <Image
                        src={previewUrl}
                        alt="Pide preview"
                        width={500}
                        height={400}
                        className="rounded-xl shadow-lg object-cover w-full h-auto border-4 border-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {selectedFile && (
                <div className="text-center">
                  <button
                    onClick={analyzeImage}
                    disabled={isAnalyzing}
                    className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-10 rounded-xl transition-all duration-200 transform hover:scale-105 disabled:scale-100 shadow-lg disabled:shadow-none flex items-center mx-auto space-x-3"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Analiz Ediliyor...</span>
                      </>
                    ) : (
                      <>
                        <span>🔍</span>
                        <span>Kalite Kontrolü Yap</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Error Section */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 rounded-lg shadow-md">
              <div className="p-6">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">❌</span>
                  <div>
                    <h3 className="text-lg font-semibold text-red-800">Hata Oluştu</h3>
                    <p className="text-red-700 mt-1">{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Results Section */}
          {result && (
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-6">
                <h2 className="text-2xl font-bold text-white flex items-center">
                  📊 Analiz Sonuçları
                </h2>
                <p className="text-blue-100 mt-2">Yapay zeka analiz raporu</p>
              </div>
              
              <div className="p-8">
                <div className="grid lg:grid-cols-2 gap-8">
                  {/* Left Column - Main Results */}
                  <div className="space-y-6">
                    {/* Product Type */}
                    <div className="bg-orange-50 rounded-xl p-6 border border-orange-200">
                      <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center">
                        🥖 Tespit Edilen Ürün
                      </h3>
                      <p className="text-2xl font-bold text-orange-600">{result.pideType}</p>
                    </div>
                    
                    {/* Quality Status */}
                    <div className={`rounded-xl p-6 border-2 ${
                      result.isQualityOk 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-red-50 border-red-200'
                    }`}>
                      <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center">
                        {result.isQualityOk ? '✅' : '❌'} Kalite Durumu
                      </h3>
                      <div className={`inline-flex items-center px-6 py-3 rounded-full text-lg font-bold ${
                        result.isQualityOk 
                          ? 'bg-green-100 text-green-800 border-2 border-green-300' 
                          : 'bg-red-100 text-red-800 border-2 border-red-300'
                      }`}>
                        {result.isQualityOk ? '✅ Standartlara Uygun' : '❌ Standartlara Uygun Değil'}
                      </div>
                    </div>
                    
                    {/* Confidence Score */}
                    <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                      <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                        📈 Güven Skoru
                      </h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-600">Analiz Güvenilirliği</span>
                          <span className="text-lg font-bold text-blue-600">%{result.confidence}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-1000 ease-out" 
                            style={{ width: `${result.confidence}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Right Column - Issues and Explanation */}
                  <div className="space-y-6">
                    {/* Issues */}
                    {result.issues.length > 0 && (
                      <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-200">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                          ⚠️ Tespit Edilen Sorunlar
                        </h3>
                        <ul className="space-y-3">
                          {result.issues.map((issue, index) => (
                            <li key={index} className="flex items-start bg-white rounded-lg p-3 border border-yellow-200">
                              <span className="text-red-500 mr-3 text-lg">•</span>
                              <span className="text-gray-700 font-medium">{issue}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {/* Detailed Explanation */}
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                        📝 Detaylı Açıklama
                      </h3>
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <p className="text-gray-700 leading-relaxed">{result.explanation}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 