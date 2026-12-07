import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import messages from './translations.vi.json';

const identity = value => value;
const LanguageContext = createContext({ language: 'en', locale: 'en-US', t: identity, enabled: false });
export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ config, children, staff = false }) {
  const enabled = config.languages?.includes('vi') && !staff;
  const storageKey = `${config.slug}:language`;
  // First render matches the English prerender. Read preferences after hydration.
  const [language, setLanguage] = useState('en');
  useEffect(() => {
    if (!enabled) return;
    try { if (localStorage.getItem(storageKey) === 'vi') setLanguage('vi'); } catch { /* Storage may be disabled. */ }
  }, [enabled, storageKey]);
  useEffect(() => {
    document.documentElement.lang = enabled ? language : 'en';
  }, [enabled, language]);
  const value = useMemo(() => {
    const dictionary = { ...messages, ...config.translations?.vi };
    const t = input => {
      if (!enabled || language !== 'vi' || typeof input !== 'string' || !input.trim()) return input;
      const key = input.trim();
      let translated = dictionary[key];
      if (!translated && /^From \$[\d,.]+$/.test(key)) translated = key.replace('From', 'Từ');
      if (!translated && /^Request /.test(key) && dictionary[key.slice(8)]) translated = `Yêu cầu ${dictionary[key.slice(8)]}`;
      if (!translated && /^Call /.test(key)) translated = `Gọi ${key.slice(5)}`;
      if (!translated && /^Step [12] of 2$/.test(key)) translated = `Bước ${key[5]} / 2`;
      if (!translated && key === `${config.name} home`) translated = `${config.name} — Trang chủ`;
      return translated ? input.replace(key, translated) : input;
    };
    return { enabled, language, locale: language === 'vi' ? 'vi-VN' : 'en-US', t, setLanguage: next => {
      setLanguage(next);
      try { localStorage.setItem(storageKey, next); } catch { /* Switching still works without storage. */ }
    } };
  }, [config, enabled, language, storageKey]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/* Adapted from Halaska UI SegmentedControl (MIT), https://ui.halaska.com.
 * Two equal segments keep the sliding indicator aligned without layout measurement.
 */
export function LanguageSwitch() {
  const { enabled, language, setLanguage, t } = useLanguage();
  if (!enabled) return null;
  return <div className="eb-language" role="radiogroup" aria-label="Language / Ngôn ngữ" data-language={language} onKeyDown={event => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 'en' : event.key === 'End' ? 'vi' : language === 'en' ? 'vi' : 'en';
    setLanguage(next);
    event.currentTarget.querySelector(`[data-locale="${next}"]`)?.focus();
  }}>
    <span className="eb-language-thumb" aria-hidden="true"/>
    {[['en','English'],['vi','Tiếng Việt']].map(([code,label]) => <button type="button" role="radio" key={code} lang={code} data-locale={code} aria-checked={language === code} tabIndex={language === code ? 0 : -1} onClick={() => setLanguage(code)}>{label}</button>)}
    <span className="eb-language-status" role="status">{t(language === 'vi' ? 'Vietnamese selected' : 'English selected')}</span>
  </div>;
}
