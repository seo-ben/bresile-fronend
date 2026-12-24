import React, { createContext, useContext, useEffect, useState } from 'react';
import { API_ENDPOINTS } from '../config/api';
import { useLanguage } from '../i18n/LanguageContext';

export interface SiteSettings {
  site_name: string;
  tagline: string;
  tagline_fr: string;
  tagline_en: string;
  tagline_pt: string;
  logo_url: string;
  contact_email: string;
  contact_phone: string;
  show_email_in_footer?: boolean;
  show_phone_in_footer?: boolean;
  contact_address: string;
  website_url: string;
  cert_director_name?: string;
  cert_director_title?: string;
  cert_weekly_hours?: string;
  cert_legal_footer?: string;
  alt_payment_url?: string;
}

const SETTINGS_CACHE_KEY = 'site_settings_cache_v2';

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: 'EDUCULT',
  tagline: 'ÉCOLE DE PORTUGAIS & MOBILITÉ AU BRÉSIL',
  tagline_fr: 'ÉCOLE DE PORTUGAIS & MOBILITÉ AU BRÉSIL',
  tagline_en: 'PORTUGUESE SCHOOL & STUDENT MOBILITY IN BRAZIL',
  tagline_pt: 'ESCOLA DE PORTUGUÊS & MOBILIDADE NO BRASIL',
  logo_url: '/logo.png?v=2',
  contact_email: 'contact@educult.com.br',
  contact_phone: '+55 61 99999-0000',
  show_email_in_footer: true,
  show_phone_in_footer: true,
  contact_address: 'Brasília, Distrito Federal — Brésil',
  website_url: 'https://educult.com.br',
};

function normalizeLogoUrl(url?: string): string {
  if (!url || /\/storage\/site_branding\/logo\.png/i.test(url)) {
    return '/logo.png?v=2';
  }
  if (/\/logo\.png$/i.test(url)) {
    return `${url}?v=2`;
  }
  return url;
}

function readCachedSettings(): SiteSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    localStorage.removeItem('site_settings_cache_v1');
    const raw = localStorage.getItem(SETTINGS_CACHE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        logo_url: normalizeLogoUrl(parsed.logo_url),
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SETTINGS;
}

const SiteSettingsContext = createContext<SiteSettings>(DEFAULT_SETTINGS);

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang } = useLanguage();
  const [settings, setSettings] = useState<SiteSettings>(() => readCachedSettings());

  useEffect(() => {
    const fetchSettings = () => {
      fetch(`${API_ENDPOINTS.siteSettings}?lang=${lang}&_t=${Date.now()}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((payload) => {
          if (payload?.data) {
            const nextSettings = {
              ...DEFAULT_SETTINGS,
              ...payload.data,
              logo_url: normalizeLogoUrl(payload.data.logo_url),
            };
            setSettings(nextSettings);
            try {
              localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(nextSettings));
            } catch {
              // ignore storage errors
            }
          }
        })
        .catch(() => {});
    };

    fetchSettings();
    window.addEventListener('focus', fetchSettings);
    return () => window.removeEventListener('focus', fetchSettings);
  }, [lang]);

  // Synchroniser le titre et le favicon de l'onglet du navigateur avec le nom et le logo configurés par l'admin
  useEffect(() => {
    if (settings.site_name) {
      document.title = `${settings.site_name} — ${settings.tagline || DEFAULT_SETTINGS.tagline}`;
    }
    if (settings.logo_url) {
      const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (favicon) {
        favicon.href = settings.logo_url;
      }
    }
  }, [settings.site_name, settings.tagline, settings.logo_url]);

  return (
    <SiteSettingsContext.Provider value={settings}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => useContext(SiteSettingsContext);
