import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ShieldCheck, ShieldAlert, ShieldX, Download, RotateCcw, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

export interface AnalysisResult {
  real: number;
  aiGenerated: number;
  manipulated: number;
  riskLevel: 'low' | 'medium' | 'high';
  findings: string[];
}

const CircularProgress = ({ value, color, label, size = 100 }: { value: number; color: string; label: string; size?: number }) => {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="hsl(var(--muted))" strokeWidth="6" fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          strokeDasharray={circumference}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: size, height: size }}>
        <span className="text-2xl font-bold text-foreground">{value}%</span>
      </div>
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
    </div>
  );
};

interface ResultsDisplayProps {
  result: AnalysisResult;
  onNewAnalysis: () => void;
}

const ResultsDisplay = ({ result, onNewAnalysis }: ResultsDisplayProps) => {
  const { t } = useTranslation();

  const riskConfig = {
    low: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10 border-success/20' },
    medium: { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10 border-warning/20' },
    high: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10 border-destructive/20' },
  };

  const risk = riskConfig[result.riskLevel];
  const RiskIcon = risk.icon;

  return (
    <section className="py-20">
      <div className="container mx-auto px-4 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">{t('results.title')}</h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="glass-strong rounded-2xl p-6 sm:p-8 space-y-8"
        >
          {/* Score Circles */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-6 text-center">{t('results.score')}</h3>
            <div className="flex justify-center gap-8 flex-wrap">
              <div className="relative">
                <CircularProgress value={result.real} color="hsl(var(--success))" label={t('results.real')} />
              </div>
              <div className="relative">
                <CircularProgress value={result.aiGenerated} color="hsl(var(--warning))" label={t('results.aiGenerated')} />
              </div>
              <div className="relative">
                <CircularProgress value={result.manipulated} color="hsl(var(--destructive))" label={t('results.manipulated')} />
              </div>
            </div>
          </div>

          {/* Risk Badge */}
          <div className="flex justify-center">
            <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border ${risk.bg}`}>
              <RiskIcon className={`w-5 h-5 ${risk.color}`} />
              <span className={`font-semibold ${risk.color}`}>
                {t(`results.riskLevels.${result.riskLevel}`)}
              </span>
            </div>
          </div>

          {/* Findings */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">{t('results.findings')}</h3>
            <div className="space-y-3">
              {result.findings.map((findingKey, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.15 }}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/30"
                >
                  <div className="mt-0.5 w-2 h-2 rounded-full bg-primary shrink-0" />
                  <p className="text-sm text-foreground/80">{t(`findings.${findingKey}`)}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => {
                const text = `AI Content Authenticity Report\n\nReal: ${result.real}%\nAI Generated: ${result.aiGenerated}%\nManipulated: ${result.manipulated}%\nRisk: ${result.riskLevel}\n\nFindings:\n${result.findings.map(f => `- ${t(`findings.${f}`)}`).join('\n')}`;
                const blob = new Blob([text], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'authenticity-report.txt';
                a.click();
              }}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl glass border-primary/20 text-primary font-medium hover:bg-primary/10 transition-colors"
            >
              <Download className="w-4 h-4" />
              {t('results.download')}
            </button>
            <button
              onClick={onNewAnalysis}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:brightness-110 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              {t('results.newAnalysis')}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ResultsDisplay;
