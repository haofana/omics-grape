import { createContext, useState, useEffect } from 'react';
import { homeI18n } from '@/locales';

export const I18nContext = createContext({
  t: (k) => k,
  locale: 'zh',
  setLocale: () => {},
  dict: homeI18n,
  loading: false
});

export function I18nProvider({ children }) {
  const [locale, setLocale] = useState('zh');
  const [dict, setDict] = useState(homeI18n);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDict = async () => {
      try {
        const res = await fetch('/api/i18n');
        const raw = await res.json();
        setDict(raw);
      } catch (e) {
        console.error('i18n加载失败', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDict();
  }, []);

  const tRaw = (key) => {
    if (loading) return homeI18n[key]?.[locale] ?? key;
    const item = dict[key];
    if (!item) return key;
    return item[locale] ?? key;
  };

  // 兼容两种写法
  const t = new Proxy(tRaw, {
    get(target, prop) {
      if (typeof prop === 'string') {
        return tRaw(prop);
      }
      return Reflect.get(target, prop);
    }
  });

  return (
    <I18nContext.Provider value={{ t, locale, setLocale, dict, loading }}>
      {children}
    </I18nContext.Provider>
  );
}
