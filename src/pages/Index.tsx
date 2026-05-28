
import React from 'react';
import AppLayout from '@/components/AppLayout';
import { AppProvider } from '@/contexts/AppContext';
import { TelegramProvider } from '@/hooks/useTelegram';

const Index: React.FC = () => {
  return (
    <TelegramProvider>
      <AppProvider>
        <AppLayout />
      </AppProvider>
    </TelegramProvider>
  );
};

export default Index;
