import React, { createContext, useContext, useState, useEffect } from 'react';
import type { MatchPrediction, LedgerEntry } from './mockData';

type TabType = 'locks' | 'ledger' | 'sources' | 'me';

interface StateContextType {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeDetailMatch: MatchPrediction | null;
  setActiveDetailMatch: (match: MatchPrediction | null) => void;
  activeLossExplanation: LedgerEntry | null;
  setActiveLossExplanation: (entry: LedgerEntry | null) => void;
  toast: string | null;
  showToast: (message: string) => void;
}

const StateContext = createContext<StateContextType | undefined>(undefined);

export const StateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabState] = useState<TabType>('locks');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark'); // Dark is preferred for betting apps
  const [activeDetailMatch, setActiveDetailMatch] = useState<MatchPrediction | null>(null);
  const [activeLossExplanation, setActiveLossExplanation] = useState<LedgerEntry | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Sync theme with HTML data attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2000);
  };

  const setActiveTab = (tab: TabType) => {
    setActiveTabState(tab);
    // Auto-scroll to top when switching tabs
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <StateContext.Provider
      value={{
        activeTab,
        setActiveTab,
        theme,
        toggleTheme,
        activeDetailMatch,
        setActiveDetailMatch,
        activeLossExplanation,
        setActiveLossExplanation,
        toast,
        showToast,
      }}
    >
      {children}
    </StateContext.Provider>
  );
};

// The provider and hook intentionally share this small state module.
// eslint-disable-next-line react-refresh/only-export-components
export const useAppState = () => {
  const context = useContext(StateContext);
  if (!context) {
    throw new Error('useAppState must be used within a StateProvider');
  }
  return context;
};
