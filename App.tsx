import React, { useState, useEffect } from 'react';
import { Calendar, Wallet, CheckSquare } from 'lucide-react';
import { ItineraryView } from './components/ItineraryView';
import { FinanceView } from './components/FinanceView';
import { PrepView } from './components/PrepView';
import { TabButton } from './components/ui';
import { AppTab, ItineraryItem, ExpenseItem, ChecklistItem, Language } from './types';
import { t } from './i18n';

// Storage Keys
const STORAGE_KEYS = {
  ITINERARY: 'tw_trip_itinerary',
  EXPENSES: 'tw_trip_expenses',
  CHECKLIST: 'tw_trip_checklist',
  LANGUAGE: 'tw_trip_language',
  CUSTOM_CATS_ITINERARY: 'tw_trip_cats_itinerary',
  CUSTOM_CATS_EXPENSE: 'tw_trip_cats_expense'
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.ITINERARY);

  // --- State & Persistence ---

  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language) || 'en';
  });

  const [itineraryItems, setItineraryItems] = useState<ItineraryItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ITINERARY);
    return saved ? JSON.parse(saved) : [];
  });

  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    return saved ? JSON.parse(saved) : [];
  });

  const [checklist, setChecklist] = useState<ChecklistItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CHECKLIST);
    return saved ? JSON.parse(saved) : [
      { id: '1', text: 'Passport', completed: false },
      { id: '2', text: 'Power Bank', completed: false },
    ];
  });

  const [customItineraryCats, setCustomItineraryCats] = useState<string[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_CATS_ITINERARY);
    return saved ? JSON.parse(saved) : [];
  });

  const [customExpenseCats, setCustomExpenseCats] = useState<string[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_CATS_EXPENSE);
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ITINERARY, JSON.stringify(itineraryItems));
  }, [itineraryItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(checklist));
  }, [checklist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_CATS_ITINERARY, JSON.stringify(customItineraryCats));
  }, [customItineraryCats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_CATS_EXPENSE, JSON.stringify(customExpenseCats));
  }, [customExpenseCats]);

  // --- Handlers ---
  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'zh' : 'en');
  };

  const handleAddItineraryCat = (cat: string) => {
     if (!customItineraryCats.includes(cat)) {
        setCustomItineraryCats(prev => [...prev, cat]);
     }
  };

  const handleDeleteItineraryCat = (cat: string) => {
     setCustomItineraryCats(prev => prev.filter(c => c !== cat));
  };

  const handleAddExpenseCat = (cat: string) => {
     if (!customExpenseCats.includes(cat)) {
        setCustomExpenseCats(prev => [...prev, cat]);
     }
  };

  const handleDeleteExpenseCat = (cat: string) => {
     setCustomExpenseCats(prev => prev.filter(c => c !== cat));
  };

  // --- Render ---

  return (
    <div className="bg-japan-bg min-h-screen font-serif text-japan-text max-w-md mx-auto relative shadow-2xl overflow-hidden flex flex-col">
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar scroll-smooth">
        {activeTab === AppTab.ITINERARY && (
          <ItineraryView 
            items={itineraryItems} 
            setItems={setItineraryItems} 
            language={language}
            customCategories={customItineraryCats}
            onAddCategory={handleAddItineraryCat}
            onDeleteCategory={handleDeleteItineraryCat}
            toggleLanguage={toggleLanguage}
          />
        )}
        {activeTab === AppTab.FINANCE && (
          <FinanceView 
            expenses={expenses} 
            setExpenses={setExpenses} 
            language={language}
            customCategories={customExpenseCats}
            onAddCategory={handleAddExpenseCat}
            onDeleteCategory={handleDeleteExpenseCat}
            toggleLanguage={toggleLanguage}
          />
        )}
        {activeTab === AppTab.PREP && (
          <PrepView 
            checklist={checklist} 
            setChecklist={setChecklist} 
            language={language}
            toggleLanguage={toggleLanguage}
          />
        )}
      </main>

      {/* New Fixed Bottom Navigation */}
      <nav className="flex-shrink-0 bg-white/95 backdrop-blur border-t border-stone-200 flex justify-around items-center px-4 pb-safe z-50 h-[72px]">
        <TabButton 
          active={activeTab === AppTab.ITINERARY} 
          onClick={() => setActiveTab(AppTab.ITINERARY)}
          icon={<Calendar size={24} />}
          label={t('tab_plan', language)}
        />
        <TabButton 
          active={activeTab === AppTab.FINANCE} 
          onClick={() => setActiveTab(AppTab.FINANCE)}
          icon={<Wallet size={24} />}
          label={t('tab_wallet', language)}
        />
        <TabButton 
          active={activeTab === AppTab.PREP} 
          onClick={() => setActiveTab(AppTab.PREP)}
          icon={<CheckSquare size={24} />}
          label={t('tab_prep', language)}
        />
      </nav>

    </div>
  );
};

export default App;