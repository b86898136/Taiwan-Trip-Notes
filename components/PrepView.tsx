
import React, { useState, useEffect } from 'react';
import { ChecklistItem, Language } from '../types';
import { Card, Button, LanguageToggle, SegmentedControl } from './ui';
import { CheckSquare, Info, Plus, Sparkles, Trash2, RefreshCw, Siren } from 'lucide-react';
import { getTaiwanCulturalTips } from '../services/geminiService';
import { t } from '../i18n';

interface Props {
  checklist: ChecklistItem[];
  setChecklist: React.Dispatch<React.SetStateAction<ChecklistItem[]>>;
  language: Language;
  toggleLanguage: () => void;
}

const TIPS_STORAGE_KEY = 'tw_trip_tips_data_v2'; 

export const PrepView: React.FC<Props> = ({ checklist, setChecklist, language, toggleLanguage }) => {
  const [activeTab, setActiveTab] = useState<'LIST' | 'TIPS'>('LIST');
  const [newItemText, setNewItemText] = useState('');
  
  // Tips state
  const [tips, setTips] = useState<string[]>([]);
  const [loadingTips, setLoadingTips] = useState(false);

  // Load tips from storage on mount/lang change
  useEffect(() => {
    const savedTips = localStorage.getItem(TIPS_STORAGE_KEY + '_' + language);
    if (savedTips) {
      setTips(JSON.parse(savedTips));
    } else {
        setTips([]); 
    }
  }, [language]);

  // Effect to fetch if empty and tab is open, but only if not already loading
  useEffect(() => {
    if (activeTab === 'TIPS' && tips.length === 0 && !loadingTips) {
      // Check storage again to be safe
      const savedTips = localStorage.getItem(TIPS_STORAGE_KEY + '_' + language);
      if (!savedTips) {
          fetchTips();
      }
    }
  }, [activeTab, language]);

  const fetchTips = async () => {
    setLoadingTips(true);
    const data = await getTaiwanCulturalTips(language);
    setTips(data);
    localStorage.setItem(TIPS_STORAGE_KEY + '_' + language, JSON.stringify(data));
    setLoadingTips(false);
  };

  const handleRefreshTips = () => {
    fetchTips();
  };

  const handleAdd = () => {
    if (newItemText.trim()) {
      setChecklist(prev => [...prev, { id: Date.now().toString(), text: newItemText, completed: false }]);
      setNewItemText('');
    }
  };

  const toggleItem = (id: string) => {
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const deleteItem = (id: string) => {
    setChecklist(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="p-4 pb-24 space-y-6">
      <header className="px-2 pt-4 space-y-4">
        <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-japan-text font-serif">{t('prep_title', language)}</h1>
            <LanguageToggle onClick={toggleLanguage} />
        </div>
        <SegmentedControl
            options={[
                { value: 'LIST', label: t('checklist', language) },
                { value: 'TIPS', label: t('tips', language) },
            ]}
            value={activeTab}
            onChange={(val) => setActiveTab(val as any)}
        />
      </header>

      {activeTab === 'LIST' && (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-4">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={newItemText}
              onChange={e => setNewItemText(e.target.value)}
              placeholder="Add item..."
              className="flex-1 bg-white rounded-xl p-3 shadow-sm border border-stone-100 focus:outline-none focus:border-japan-text font-serif"
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
            />
            <button onClick={handleAdd} className="bg-japan-text text-white p-3 rounded-xl shadow-sm">
              <Plus size={24} />
            </button>
          </div>

          <div className="space-y-2">
            {checklist.map(item => (
              <div 
                key={item.id} 
                className={`group flex items-center justify-between p-4 bg-white rounded-xl border transition-all ${item.completed ? 'border-transparent opacity-60 bg-stone-50' : 'border-stone-100 shadow-sm'}`}
              >
                <div 
                  className="flex items-center gap-3 flex-1 cursor-pointer"
                  onClick={() => toggleItem(item.id)}
                >
                  <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${item.completed ? 'bg-japan-accent border-japan-accent text-white' : 'border-stone-300'}`}>
                    {item.completed && <CheckSquare size={14} />}
                  </div>
                  <span className={`font-medium font-serif ${item.completed ? 'line-through text-stone-400' : 'text-japan-text'}`}>
                    {item.text}
                  </span>
                </div>
                <button onClick={() => deleteItem(item.id)} className="text-stone-300 hover:text-red-400 p-1">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {checklist.length === 0 && (
              <div className="text-center py-10 text-stone-400 text-sm font-sans">
                Ready to pack? Add items here.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'TIPS' && (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-4">
          {/* Static Essential Rules */}
          <Card className="bg-red-50 border border-red-100 p-5">
             <div className="flex gap-3 mb-3">
               <Siren className="text-red-400 shrink-0" />
               <h3 className="font-bold text-red-900 font-serif">{t('essential_rules', language)}</h3>
             </div>
             <ul className="list-disc list-inside space-y-2 text-sm text-red-900/80 font-serif">
                <li>{t('rule_mrt', language)}</li>
                <li>{t('rule_pork', language)}</li>
                <li>{t('rule_visas', language)}</li>
             </ul>
          </Card>

          <Card className="bg-[#FFF4E6] border-none">
             <div className="flex gap-3">
               <Info className="text-orange-400 shrink-0" />
               <div>
                 <h3 className="font-bold text-orange-900 mb-1 font-serif">{t('good_to_know', language)}</h3>
                 <p className="text-sm text-orange-800/80 font-serif">
                   {t('good_to_know_desc', language)}
                 </p>
               </div>
             </div>
          </Card>

          <div className="flex justify-between items-center mt-6">
            <h3 className="font-bold text-japan-text flex items-center gap-2 font-serif">
              <Sparkles size={16} className="text-japan-accent" />
              {t('ai_tips_title', language)}
            </h3>
            {!loadingTips && (
              <button onClick={handleRefreshTips} className="p-2 text-stone-400 hover:text-japan-text">
                <RefreshCw size={14} />
              </button>
            )}
          </div>

          {loadingTips ? (
             <div className="flex flex-col items-center py-10 gap-3">
               <div className="w-8 h-8 border-4 border-stone-200 border-t-japan-accent rounded-full animate-spin" />
               <p className="text-xs text-stone-400 font-sans">{t('tips_loading', language)}</p>
             </div>
          ) : (
            <div className="grid gap-3">
              {tips.map((tip, idx) => (
                <Card key={idx} className="bg-white border-l-4 border-l-japan-accent">
                  <p className="text-stone-600 text-sm leading-relaxed font-serif">{tip}</p>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};