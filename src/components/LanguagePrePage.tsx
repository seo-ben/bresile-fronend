import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage, type Language } from '../i18n/LanguageContext';
import './LanguagePrePage.css';

const SESSION_KEY = 'brasile_lang_chosen_session';

const FranceFlagSvg = () => (
  <svg viewBox="0 0 100 100" className="lang-flag-svg" aria-hidden="true">
    <defs>
      <clipPath id="clip-fr">
        <circle cx="50" cy="50" r="48" />
      </clipPath>
      <radialGradient id="gloss-fr" cx="35%" cy="25%" r="70%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
        <stop offset="45%" stopColor="#ffffff" stopOpacity="0.06" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
      </radialGradient>
    </defs>
    <g clipPath="url(#clip-fr)">
      <rect x="0" y="0" width="34" height="100" fill="#002699" />
      <rect x="33.5" y="0" width="33" height="100" fill="#ffffff" />
      <rect x="66" y="0" width="34" height="100" fill="#ed2939" />
      <circle cx="50" cy="50" r="48" fill="url(#gloss-fr)" />
    </g>
  </svg>
);

const UkFlagSvg = () => (
  <svg viewBox="0 0 100 100" className="lang-flag-svg" aria-hidden="true">
    <defs>
      <clipPath id="clip-uk">
        <circle cx="50" cy="50" r="48" />
      </clipPath>
      <radialGradient id="gloss-uk" cx="35%" cy="25%" r="70%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
        <stop offset="48%" stopColor="#ffffff" stopOpacity="0.05" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
      </radialGradient>
    </defs>
    <g clipPath="url(#clip-uk)">
      <rect width="100" height="100" fill="#012169" />
      {/* Diagonales blanches */}
      <path d="M-10,-10 L110,110 M110,-10 L-10,110" stroke="#ffffff" strokeWidth="20" />
      {/* Diagonales rouges */}
      <path d="M-10,-10 L110,110 M110,-10 L-10,110" stroke="#c8102e" strokeWidth="9" />
      {/* Croix blanche */}
      <path d="M50,0 V100 M0,50 H100" stroke="#ffffff" strokeWidth="28" />
      {/* Croix rouge */}
      <path d="M50,0 V100 M0,50 H100" stroke="#c8102e" strokeWidth="16" />
      <circle cx="50" cy="50" r="48" fill="url(#gloss-uk)" />
    </g>
  </svg>
);

const BrazilFlagSvg = () => (
  <svg viewBox="0 0 100 100" className="lang-flag-svg" aria-hidden="true">
    <defs>
      <clipPath id="clip-br">
        <circle cx="50" cy="50" r="48" />
      </clipPath>
      <clipPath id="clip-br-sphere">
        <circle cx="50" cy="50" r="18" />
      </clipPath>
      <radialGradient id="gloss-br" cx="35%" cy="25%" r="70%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
        <stop offset="48%" stopColor="#ffffff" stopOpacity="0.06" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
      </radialGradient>
    </defs>
    <g clipPath="url(#clip-br)">
      <rect width="100" height="100" fill="#009c3b" />
      <polygon points="50,15 89,50 50,85 11,50" fill="#ffdf00" />
      <circle cx="50" cy="50" r="18" fill="#002776" />
      <g clipPath="url(#clip-br-sphere)">
        <path
          d="M28,48 Q50,39 72,53"
          fill="none"
          stroke="#ffffff"
          strokeWidth="4.5"
        />
      </g>
      <circle cx="50" cy="50" r="48" fill="url(#gloss-br)" />
    </g>
  </svg>
);

const GlobeEmblemSvg = () => (
  <svg viewBox="0 0 140 110" className="lang-globe-svg" aria-hidden="true">
    <defs>
      <radialGradient id="globe-ocean" cx="38%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#60c8ff" />
        <stop offset="50%" stopColor="#1d6fe8" />
        <stop offset="100%" stopColor="#0b2f8a" />
      </radialGradient>
      <linearGradient id="orbit-green" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#16a34a" />
        <stop offset="50%" stopColor="#4ade80" />
        <stop offset="100%" stopColor="#15803d" />
      </linearGradient>
      <linearGradient id="orbit-gold" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="50%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#eab308" />
      </linearGradient>
      <clipPath id="globe-circle-clip">
        <circle cx="70" cy="52" r="35" />
      </clipPath>
    </defs>

    {/* Halo lumineux derrière le globe */}
    <ellipse cx="70" cy="55" rx="54" ry="34" fill="rgba(56, 189, 248, 0.24)" />

    {/* Partie arrière des anneaux orbitaux */}
    <ellipse
      cx="70"
      cy="54"
      rx="50"
      ry="16"
      transform="rotate(-18 70 54)"
      fill="none"
      stroke="url(#orbit-green)"
      strokeWidth="5"
      opacity="0.72"
    />

    {/* Sphère du globe */}
    <circle cx="70" cy="52" r="35" fill="url(#globe-ocean)" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />

    {/* Continents stylisés */}
    <g clipPath="url(#globe-circle-clip)" fill="#f8fafc" opacity="0.92">
      <path d="M48,22 C56,22 61,27 60,33 C59,39 53,41 55,47 C57,52 66,55 64,63 C62,71 54,78 49,75 C44,72 45,62 42,56 C38,49 36,36 42,27 Z" />
      <path d="M74,24 C84,21 96,26 98,35 C100,43 93,48 89,53 C86,57 88,65 82,69 C76,72 72,64 72,56 C72,49 77,45 75,38 C73,32 69,26 74,24 Z" />
      <ellipse cx="56" cy="30" rx="18" ry="10" fill="#ffffff" opacity="0.24" />
    </g>

    {/* Partie avant de l'anneau jaune/or (Brésil) */}
    <path
      d="M20,66 C34,82 104,76 120,46"
      fill="none"
      stroke="url(#orbit-gold)"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M24,62 C44,76 98,70 116,42"
      fill="none"
      stroke="url(#orbit-green)"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  </svg>
);

const LANGUAGE_CHOICES: Array<{
  code: Language;
  label: string;
  Flag: React.FC;
}> = [
  { code: 'fr', label: 'Français', Flag: FranceFlagSvg },
  { code: 'en', label: 'English', Flag: UkFlagSvg },
  { code: 'pt', label: 'Português', Flag: BrazilFlagSvg },
];

const PREPAGE_COPY: Record<Language, { title: string; subtitle: string }> = {
  en: {
    title: 'Choose your language',
    subtitle: 'Select your preferred language to continue',
  },
  fr: {
    title: 'Choisissez votre langue',
    subtitle: 'Sélectionnez la langue de votre choix pour continuer',
  },
  pt: {
    title: 'Escolha seu idioma',
    subtitle: 'Selecione o idioma de sua preferência para continuar',
  },
};

export const LanguagePrePage: React.FC = () => {
  const { setLang } = useLanguage();
  const location = useLocation();
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem(SESSION_KEY);
  });
  const [isClosing, setIsClosing] = useState(false);
  const [featuredLang, setFeaturedLang] = useState<Language>('en');

  // Ne pas bloquer les liens directs de vérification consulaire par QR Code
  const isBypassRoute = location.pathname.startsWith('/verifier-attestation');

  useEffect(() => {
    if (isVisible && !isBypassRoute) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [isVisible, isBypassRoute]);

  if (!isVisible || isBypassRoute) {
    return null;
  }

  const handleSelectLanguage = (code: Language) => {
    setLang(code);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(SESSION_KEY, '1');
    }
    setIsClosing(true);
    window.setTimeout(() => {
      setIsVisible(false);
    }, 280);
  };

  const activeCopy = PREPAGE_COPY[featuredLang];

  return (
    <div
      className={`lang-prepage-overlay ${isClosing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-prepage-title"
      style={{
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
      }}
    >
      <div
        className={`lang-prepage-card ${isClosing ? 'is-closing' : ''}`}
        style={{
          backdropFilter: 'blur(28px) saturate(160%)',
          WebkitBackdropFilter: 'blur(28px) saturate(160%)',
        }}
      >
        {/* Globe 3D orbital en haut de la carte */}
        <div className="lang-prepage-globe-wrap">
          <GlobeEmblemSvg />
        </div>

        {/* Titre & Sous-titre */}
        <h1 id="lang-prepage-title" className="lang-prepage-title">
          {activeCopy.title}
        </h1>
        <p className="lang-prepage-subtitle">
          {activeCopy.subtitle}
        </p>

        {/* Les 3 drapeaux circulaires + noms en bas + zoom avant (English par défaut) */}
        <div
          className="lang-prepage-options"
          onMouseLeave={() => setFeaturedLang('en')}
        >
          {LANGUAGE_CHOICES.map(({ code, label, Flag }) => {
            const isFeatured = featuredLang === code;
            return (
              <button
                key={code}
                type="button"
                className={`lang-choice-btn ${isFeatured ? 'is-featured' : 'is-receded'}`}
                onMouseEnter={() => setFeaturedLang(code)}
                onFocus={() => setFeaturedLang(code)}
                onClick={() => handleSelectLanguage(code)}
                aria-label={label}
              >
                <span className="lang-flag-ring">
                  <Flag />
                </span>
                <span className="lang-choice-name">{label}</span>
                <span className="lang-choice-glow" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {/* Séparateur lumineux avec icône avion en bas */}
        <div className="lang-prepage-footer-divider" aria-hidden="true">
          <span className="lang-divider-line" />
          <svg viewBox="0 0 24 24" className="lang-plane-icon" fill="currentColor">
            <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
          </svg>
          <span className="lang-divider-line" />
        </div>
      </div>
    </div>
  );
};
