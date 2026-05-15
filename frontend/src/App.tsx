import React from 'react';
import { ConfigProvider, theme } from 'antd';
import { AppProvider } from './context/AppContext';
import AppLayout from './components/layout/AppLayout';
import './index.css';

const App: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#4F46E5',
          borderRadius: 8,
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        },
      }}
    >
      <AppProvider>
        <AppLayout />
      </AppProvider>
    </ConfigProvider>
  );
};

export default App;
