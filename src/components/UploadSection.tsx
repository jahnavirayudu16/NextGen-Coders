import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, Video, Link2, Upload, X, Loader2 } from 'lucide-react';

type TabType = 'image' | 'video' | 'link';

interface UploadSectionProps {
  onAnalyze: (type: TabType, data: File | string) => void;
  isAnalyzing: boolean;
  sectionRef: React.RefObject<HTMLDivElement>;
}

const UploadSection = ({ onAnalyze, isAnalyzing, sectionRef }: UploadSectionProps) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('image');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [link, setLink] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tabs = [
    { id: 'image' as TabType, icon: Image, label: t('upload.tabs.image') },
    { id: 'video' as TabType, icon: Video, label: t('upload.tabs.video') },
    { id: 'link' as TabType, icon: Link2, label: t('upload.tabs.link') },
  ];

  const handleFile = useCallback((f: File) => {
    setFile(f);
    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(f);
    } else if (f.type.startsWith('video/')) {
      setPreview(URL.createObjectURL(f));
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = () => {
    if (activeTab === 'link' && link) {
      onAnalyze('link', link);
    } else if (file) {
      onAnalyze(activeTab, file);
    }
  };

  const accept = activeTab === 'image' ? '.jpg,.jpeg,.png' : '.mp4';

  return (
    <section ref={sectionRef} className="py-20">
      <div className="container mx-auto px-4 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">{t('upload.title')}</h2>
          <p className="text-muted-foreground">{t('upload.subtitle')}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="glass-strong rounded-2xl p-6 sm:p-8"
        >
          {/* Tabs */}
          <div className="flex gap-1 p-1 rounded-xl bg-muted/50 mb-6">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); clearFile(); setLink(''); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground shadow-lg'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Upload Area */}
          <AnimatePresence mode="wait">
            {activeTab !== 'link' ? (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {!file ? (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
                      dragOver
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-foreground font-medium mb-1">
                      {t(`upload.${activeTab}.description`)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t(`upload.${activeTab}.formats`)}
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={accept}
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    />
                  </div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden bg-muted/30">
                    <button
                      onClick={clearFile}
                      className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-background/80 text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {activeTab === 'image' && preview && (
                      <img src={preview} alt="Preview" className="w-full max-h-64 object-contain" />
                    )}
                    {activeTab === 'video' && preview && (
                      <video src={preview} controls className="w-full max-h-64" />
                    )}
                    <div className="p-3 flex items-center justify-between text-sm">
                      <span className="text-foreground truncate">{file.name}</span>
                      <span className="text-muted-foreground">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="link"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="space-y-3">
                  <input
                    type="url"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder={t('upload.link.placeholder')}
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">{t('upload.link.supported')}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Analyze Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isAnalyzing || (!file && !link)}
            onClick={handleAnalyze}
            className="w-full mt-6 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg disabled:opacity-40 disabled:cursor-not-allowed glow-primary hover:brightness-110 transition-all flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {t('upload.analyzing')}
              </>
            ) : (
              <>🛡️ {t('upload.analyze')}</>
            )}
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

export default UploadSection;
