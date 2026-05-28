import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export interface TelegramUser {
  id: string;                // stringified Telegram numeric id
  username?: string;
  first_name: string;
  last_name?: string;
  photo_url?: string;
  language_code?: string;
  is_premium?: boolean;
  is_demo: boolean;          // true when running outside Telegram
}

export interface TelegramContextValue {
  user: TelegramUser | null;
  ready: boolean;
  initData: string;
  webApp: any;
  themeIsDark: boolean;
  haptic: (kind?: 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning') => void;
  close: () => void;
}

const TelegramContext = createContext<TelegramContextValue | null>(null);

declare global {
  interface Window {
    Telegram?: {
      WebApp?: any;
    };
  }
}

const DEMO_USER_KEY = 'tg_demo_user_id';

function getDemoUser(): TelegramUser {
  let id = localStorage.getItem(DEMO_USER_KEY);
  if (!id) {
    // Stable demo user id for this browser session
    id = 'demo_' + Math.floor(100000000 + Math.random() * 899999999).toString();
    localStorage.setItem(DEMO_USER_KEY, id);
  }
  const seed = parseInt(id.replace(/\D/g, '').slice(-3) || '0', 10);
  const demoNames = ['Alex', 'Jordan', 'Sam', 'Casey', 'Morgan', 'Riley', 'Taylor', 'Drew'];
  const first = demoNames[seed % demoNames.length];
  return {
    id,
    first_name: first,
    last_name: 'Demo',
    username: `${first.toLowerCase()}_demo`,
    photo_url: '',
    language_code: 'en',
    is_premium: false,
    is_demo: true,
  };
}

export const TelegramProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [ready, setReady] = useState(false);
  const [initData, setInitData] = useState('');
  const [webApp, setWebApp] = useState<any>(null);
  const [themeIsDark, setThemeIsDark] = useState(true);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    let resolvedUser: TelegramUser;

    if (tg && tg.initDataUnsafe?.user) {
      const u = tg.initDataUnsafe.user;
      resolvedUser = {
        id: String(u.id),
        username: u.username,
        first_name: u.first_name || 'Telegram User',
        last_name: u.last_name,
        photo_url: u.photo_url,
        language_code: u.language_code,
        is_premium: u.is_premium,
        is_demo: false,
      };
      setInitData(tg.initData || '');
      setWebApp(tg);

      try {
        tg.ready();
        tg.expand();
        if (tg.setHeaderColor) tg.setHeaderColor('#09090b');
        if (tg.setBackgroundColor) tg.setBackgroundColor('#09090b');
        setThemeIsDark(tg.colorScheme === 'dark');
      } catch (e) {
        console.warn('Telegram WebApp init warning:', e);
      }
    } else {
      // Running outside Telegram - use stable demo user
      resolvedUser = getDemoUser();
    }

    setUser(resolvedUser);

    // Upsert user into Supabase so balance/orders persist
    (async () => {
      try {
        const { data: existing } = await supabase
          .from('tg_user_wallets')
          .select('telegram_user_id, balance')
          .eq('telegram_user_id', resolvedUser.id)
          .maybeSingle();

        if (!existing) {
          await supabase.from('tg_user_wallets').insert({
            telegram_user_id: resolvedUser.id,
            username: resolvedUser.username,
            first_name: resolvedUser.first_name,
            last_name: resolvedUser.last_name,
            photo_url: resolvedUser.photo_url,
            language_code: resolvedUser.language_code,
            is_premium: resolvedUser.is_premium,
            balance: 100.00, // welcome bonus
          });
          // Welcome transaction
          await supabase.from('tg_wallet_transactions').insert({
            telegram_user_id: resolvedUser.id,
            type: 'bonus',
            amount: 100.00,
            label: 'Welcome bonus - $100 demo credit'
          });
        } else {
          // Update profile fields + last active
          await supabase.from('tg_user_wallets').update({
            username: resolvedUser.username,
            first_name: resolvedUser.first_name,
            last_name: resolvedUser.last_name,
            photo_url: resolvedUser.photo_url,
            language_code: resolvedUser.language_code,
            is_premium: resolvedUser.is_premium,
            last_active: new Date().toISOString(),
          }).eq('telegram_user_id', resolvedUser.id);
        }
      } catch (e) {
        console.error('Wallet bootstrap failed:', e);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const haptic = (kind: any = 'light') => {
    try {
      const hf = window.Telegram?.WebApp?.HapticFeedback;
      if (!hf) return;
      if (['success', 'error', 'warning'].includes(kind)) {
        hf.notificationOccurred(kind);
      } else {
        hf.impactOccurred(kind);
      }
    } catch {}
  };

  const close = () => {
    try { window.Telegram?.WebApp?.close?.(); } catch {}
  };

  return (
    <TelegramContext.Provider value={{ user, ready, initData, webApp, themeIsDark, haptic, close }}>
      {children}
    </TelegramContext.Provider>
  );
};

export const useTelegram = (): TelegramContextValue => {
  const ctx = useContext(TelegramContext);
  if (!ctx) throw new Error('useTelegram must be used inside TelegramProvider');
  return ctx;
};
