import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import UploadSection from '@/components/UploadSection';
import ResultsDisplay, { type AnalysisResult } from '@/components/ResultsDisplay';
import Footer from '@/components/Footer';

const MOCK_RESULTS: Record<string, AnalysisResult> = {
  image: {
    real: 85,
    aiGenerated: 10,
    manipulated: 5,
    riskLevel: 'low',
    findings: ['metadata_intact', 'compression', 'noise_pattern'],
  },
  video: {
    real: 42,
    aiGenerated: 18,
    manipulated: 40,
    riskLevel: 'high',
    findings: ['face_symmetry', 'lip_sync', 'gan_patterns'],
  },
  link: {
    real: 68,
    aiGenerated: 25,
    manipulated: 7,
    riskLevel: 'medium',
    findings: ['gan_patterns', 'metadata_intact', 'compression'],
  },
};

const Index = () => {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const uploadRef = useRef<HTMLDivElement>(null);

  const scrollToUpload = () => {
    uploadRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAnalyze = (type: string, _data: File | string) => {
    setIsAnalyzing(true);
    // Simulate AI analysis with mock data
    setTimeout(() => {
      setResult(MOCK_RESULTS[type] || MOCK_RESULTS.image);
      setIsAnalyzing(false);
    }, 2500);
  };

  const handleNewAnalysis = () => {
    setResult(null);
    scrollToUpload();
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection onScrollToUpload={scrollToUpload} />
      {!result ? (
        <UploadSection
          sectionRef={uploadRef as React.RefObject<HTMLDivElement>}
          onAnalyze={handleAnalyze}
          isAnalyzing={isAnalyzing}
        />
      ) : (
        <ResultsDisplay result={result} onNewAnalysis={handleNewAnalysis} />
      )}
      <Footer />
    </div>
  );
};

export default Index;
