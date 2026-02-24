import { useTranslation } from 'react-i18next';
import { Shield } from 'lucide-react';

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="py-10 border-t border-border">
      <div className="container mx-auto px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Shield className="w-5 h-5 text-primary" />
          <span className="font-bold text-foreground">{t('nav.title')}</span>
        </div>
        <p className="text-sm text-muted-foreground mb-1">{t('footer.description')}</p>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} AICAC. {t('footer.rights')}</p>
      </div>
    </footer>
  );
};

export default Footer;
