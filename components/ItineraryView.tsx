
import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Plus, Trash2, ArrowLeft, ThermometerSun, Shirt, Clock, Cloud, Sun, CloudRain, Wind, Image as ImageIcon } from 'lucide-react';
import { ItineraryItem, TRIP_START, TRIP_END, Language } from '../types';
import { Card, Button, Modal, CategoryInput, LanguageToggle, SegmentedControl } from './ui';
import { getClothingRecommendation } from '../services/geminiService';
import { t, defaultCategories } from '../i18n';

interface Props {
  items: ItineraryItem[];
  setItems: React.Dispatch<React.SetStateAction<ItineraryItem[]>>;
  language: Language;
  customCategories: string[];
  onAddCategory: (cat: string) => void;
  onDeleteCategory: (cat: string) => void;
  toggleLanguage: () => void;
}

const generateDateRange = (start: string, end: string) => {
  const dates = [];
  let current = new Date(start);
  const endDate = new Date(end);
  while (current <= endDate) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
};

// Simple image processor to reduce size for localStorage
const processImage = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600; // Limit size significantly
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};

export const ItineraryView: React.FC<Props> = ({ items, setItems, language, customCategories, onAddCategory, onDeleteCategory, toggleLanguage }) => {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const tripDates = generateDateRange(TRIP_START, TRIP_END);

  const handleDelete = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const handleUpdate = (item: ItineraryItem) => {
    setItems(prev => {
        const index = prev.findIndex(i => i.id === item.id);
        if (index >= 0) {
            const newItems = [...prev];
            newItems[index] = item;
            return newItems;
        }
        return [...prev, item];
    });
    if (!defaultCategories.itinerary.includes(item.category) && !customCategories.includes(item.category)) {
        onAddCategory(item.category);
    }
  };

  if (selectedDate) {
    return (
      <DayDetailView 
        date={selectedDate} 
        onBack={() => setSelectedDate(null)}
        items={items.filter(i => i.date === selectedDate)}
        onSaveItem={handleUpdate}
        onDelete={handleDelete}
        allDates={tripDates}
        onChangeDate={(d) => setSelectedDate(d.toISOString().split('T')[0])}
        language={language}
        availableCategories={[...defaultCategories.itinerary, ...customCategories]}
        customCategories={customCategories}
        onDeleteCategory={onDeleteCategory}
        toggleLanguage={toggleLanguage}
      />
    );
  }

  return (
    <div className="p-4 pb-24 space-y-6">
      <header className="px-2 pt-4 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-japan-text font-serif">{t('trip_calendar', language)}</h1>
          <p className="text-stone-500 font-sans text-sm">Dec 25 - Jan 14 • Taiwan</p>
        </div>
        <LanguageToggle onClick={toggleLanguage} />
      </header>

      <div className="grid grid-cols-7 gap-2">
        {['S','M','T','W','T','F','S'].map((d, i) => (
          <div key={i} className="text-center text-xs text-stone-400 font-bold mb-2 font-sans">{d}</div>
        ))}
        {tripDates.map(date => {
          const dateStr = date.toISOString().split('T')[0];
          const hasItems = items.some(i => i.date === dateStr);
          const isToday = new Date().toISOString().split('T')[0] === dateStr;

          return (
            <button
              key={dateStr}
              onClick={() => setSelectedDate(dateStr)}
              className={`
                aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all
                ${isToday ? 'bg-japan-text text-white shadow-md' : 'bg-white text-stone-600 hover:bg-stone-50 border border-stone-100'}
              `}
            >
              <span className="text-sm font-medium font-sans">{date.getDate()}</span>
              {hasItems && (
                <span className={`w-1.5 h-1.5 rounded-full mt-1 ${isToday ? 'bg-japan-accent' : 'bg-japan-text'}`} />
              )}
            </button>
          );
        })}
      </div>
      
      <div className="bg-white rounded-2xl p-6 border border-stone-100">
        <h3 className="text-lg font-bold mb-2 text-japan-text font-serif">{t('summary_title', language)}</h3>
        <p className="text-stone-500 text-sm font-sans">
          {items.length} {t('summary_desc', language)} {tripDates.length} {t('summary_days', language)}.
        </p>
      </div>
    </div>
  );
};

const DayDetailView: React.FC<{
  date: string;
  onBack: () => void;
  items: ItineraryItem[];
  onSaveItem: (item: ItineraryItem) => void;
  onDelete: (id: string) => void;
  allDates: Date[];
  onChangeDate: (date: Date) => void;
  language: Language;
  availableCategories: string[];
  customCategories: string[];
  onDeleteCategory: (cat: string) => void;
  toggleLanguage: () => void;
}> = ({ date, onBack, items, onSaveItem, onDelete, allDates, onChangeDate, language, availableCategories, customCategories, onDeleteCategory, toggleLanguage }) => {
  const [viewMode, setViewMode] = useState<'PLAN' | 'ALBUM'>('PLAN');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clothingAdvice, setClothingAdvice] = useState<string>(t('loading_advice', language));
  const [editingId, setEditingId] = useState<string | null>(null);
  const albumInputRef = useRef<HTMLInputElement>(null);
  
  // Sort items by time
  const sortedItems = [...items].sort((a, b) => a.time.localeCompare(b.time));
  const dateObj = new Date(date);

  // Simulated Weather
  const seed = date.split('-').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const baseTemp = 15 + (seed % 8); 
  const condition = (seed % 3) === 0 ? "Rainy" : (seed % 3 === 1 ? "Cloudy" : "Sunny");

  // Generate 24h weather data
  const hourlyWeather = Array.from({length: 24}, (_, i) => {
    const tempOffset = -Math.cos(((i - 4) / 24) * 2 * Math.PI) * 4;
    const hourTemp = Math.round(baseTemp + tempOffset);
    let icon = <Cloud size={16} />;
    if (condition === 'Rainy') icon = <CloudRain size={16} />;
    else if (condition === 'Sunny') {
      icon = (i >= 6 && i <= 18) ? <Sun size={16} /> : <Wind size={16} />;
    }
    return { hour: i, temp: hourTemp, icon };
  });

  useEffect(() => {
    setClothingAdvice(t('loading_advice', language));
    getClothingRecommendation(date, baseTemp, condition, language).then(setClothingAdvice);
  }, [date, baseTemp, condition, language]);

  const [newItem, setNewItem] = useState<Partial<ItineraryItem>>({
    time: '09:00',
    title: '',
    category: 'Sightseeing',
    location: '',
    photos: []
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setNewItem({ time: '09:00', title: '', category: 'Sightseeing', location: '', photos: [] });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ItineraryItem) => {
    setEditingId(item.id);
    setNewItem({...item});
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (newItem.title && newItem.time) {
      onSaveItem({
        id: editingId || Date.now().toString(),
        date: date,
        time: newItem.time!,
        title: newItem.title!,
        category: newItem.category || 'Other',
        location: newItem.location || '',
        photos: newItem.photos || []
      });
      setIsModalOpen(false);
    }
  };

  const handleAlbumDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const files = Array.from(e.target.files);
        const processed = await Promise.all(files.map(processImage));
        
        const now = new Date();
        const timeString = now.toTimeString().slice(0, 5); // HH:MM

        // Create a new item specifically for these photos
        onSaveItem({
            id: Date.now().toString(),
            date: date,
            time: timeString,
            title: language === 'zh' ? '照片' : 'Photos',
            category: 'Other',
            location: '',
            photos: processed
        });

        if (albumInputRef.current) {
            albumInputRef.current.value = '';
        }
    }
  };

  const allPhotos = sortedItems.flatMap(item => item.photos || []);

  return (
    <div className="flex flex-col h-full bg-stone-50">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm sticky top-0 z-10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={onBack} className="p-2 -ml-2 text-stone-600">
                <ArrowLeft size={24} />
            </button>
            <div className="font-bold text-lg font-serif">
                {language === 'zh' 
                ? dateObj.toLocaleDateString('zh-TW', { month: 'short', day: 'numeric', weekday: 'short' })
                : dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' })
                }
            </div>
          </div>
          <LanguageToggle onClick={toggleLanguage} />
        </div>

        {/* Date Scroller */}
        <div className="flex overflow-x-auto no-scrollbar gap-2 pb-2 -mx-4 px-4">
          {allDates.map((d, i) => {
             const dStr = d.toISOString().split('T')[0];
             const isActive = dStr === date;
             return (
               <button 
                 key={dStr}
                 onClick={() => onChangeDate(d)}
                 className={`flex-shrink-0 w-12 h-14 rounded-xl flex flex-col items-center justify-center text-xs transition-colors font-sans ${isActive ? 'bg-japan-text text-white' : 'bg-stone-50 text-stone-400'}`}
               >
                 <span>
                   {language === 'zh' 
                     ? d.toLocaleDateString('zh-TW', { weekday: 'narrow' }) 
                     : d.toLocaleDateString('en-US', { weekday: 'narrow' })
                   }
                 </span>
                 <span className="font-bold text-sm">{d.getDate()}</span>
               </button>
             )
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
        {/* Weather Card */}
        <Card className="bg-gradient-to-br from-[#E8F1F2] to-[#F9F7F2] border-none p-5">
          <div className="flex justify-between items-start mb-4">
             <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-japan-text font-serif">{baseTemp}°C</span>
                  <span className="text-sm text-stone-500 font-sans">{condition}</span>
                </div>
                <div className="flex gap-2 items-center mt-2 text-sm text-stone-600 font-serif">
                    <Shirt size={16} className="text-stone-400" />
                    <span>{clothingAdvice}</span>
                </div>
             </div>
             <div className="bg-white/50 p-2 rounded-full text-yellow-600">
               <ThermometerSun size={24} />
             </div>
          </div>
          
          {/* 24h Hourly Forecast */}
          <div className="border-t border-stone-200/50 pt-4">
             <p className="text-[10px] uppercase font-bold text-stone-400 mb-3 font-sans">{t('hourly_forecast', language)}</p>
             <div className="flex overflow-x-auto no-scrollbar gap-4 pb-1">
                {hourlyWeather.map((h) => (
                  <div key={h.hour} className="flex flex-col items-center gap-1 min-w-[32px]">
                     <span className="text-[10px] text-stone-400 font-sans">{h.hour}:00</span>
                     <div className="text-japan-text/70">{h.icon}</div>
                     <span className="text-xs font-bold text-japan-text font-sans">{h.temp}°</span>
                  </div>
                ))}
             </div>
          </div>
        </Card>

        {/* View Toggle */}
        <SegmentedControl
            options={[
                { value: 'PLAN', label: t('tab_plan', language) },
                { value: 'ALBUM', label: t('album', language) },
            ]}
            value={viewMode}
            onChange={(val) => setViewMode(val as any)}
        />

        {/* Timeline or Album */}
        {viewMode === 'PLAN' && (
            <div className="space-y-3">
            <div className="flex justify-between items-center px-1">
                <h3 className="font-bold text-japan-text font-serif">{t('trip_calendar', language)}</h3>
                <button onClick={handleOpenAdd} className="text-xs bg-japan-text text-white px-3 py-1.5 rounded-full flex items-center gap-1">
                <Plus size={12} /> {t('add', language)}
                </button>
            </div>

            {sortedItems.length === 0 ? (
                <div className="text-center py-12 text-stone-400 font-sans">No plans yet.</div>
            ) : (
                <div className="relative border-l-2 border-stone-200 ml-3 space-y-6 py-2">
                {sortedItems.map((item) => (
                    <div key={item.id} className="relative pl-6">
                    <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-white border-4 border-japan-accent" />
                    <Card 
                        className="active:scale-[0.98] transition-transform cursor-pointer" 
                        onClick={() => handleOpenEdit(item)}
                    >
                        <div className="flex justify-between items-start">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-japan-accent bg-japan-accent/10 px-2 py-0.5 rounded font-sans">{item.time}</span>
                            <span className="text-xs text-stone-400 uppercase tracking-wider font-sans">{item.category}</span>
                            </div>
                            <h4 className="font-bold text-lg text-japan-text font-serif">{item.title}</h4>
                            {item.location && (
                            <a 
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location)}`}
                                target="_blank"
                                rel="noreferrer" 
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center gap-1 text-sm text-stone-500 mt-1 hover:text-japan-accent font-sans"
                            >
                                <MapPin size={14} /> {item.location}
                            </a>
                            )}
                            {item.photos && item.photos.length > 0 && (
                                <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
                                    {item.photos.slice(0, 3).map((p, idx) => (
                                        <img key={idx} src={p} alt="memory" className="w-12 h-12 rounded-lg object-cover border border-stone-100" />
                                    ))}
                                    {item.photos.length > 3 && (
                                        <div className="w-12 h-12 rounded-lg bg-stone-100 flex items-center justify-center text-xs text-stone-400 font-bold">
                                            +{item.photos.length - 3}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete(item.id);
                            }} 
                            className="text-stone-300 hover:text-red-400 p-2 -mr-2"
                        >
                            <Trash2 size={16} />
                        </button>
                        </div>
                    </Card>
                    </div>
                ))}
                </div>
            )}
            </div>
        )}

        {viewMode === 'ALBUM' && (
             <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                    <h3 className="font-bold text-japan-text font-serif">{t('album', language)}</h3>
                    {/* Simplified Add Photo button that triggers hidden input */}
                    <button onClick={() => albumInputRef.current?.click()} className="text-xs bg-japan-text text-white px-3 py-1.5 rounded-full flex items-center gap-1">
                         <Plus size={12} /> {t('add_photos', language)}
                    </button>
                    <input 
                        type="file" 
                        multiple 
                        accept="image/*" 
                        className="hidden" 
                        ref={albumInputRef}
                        onChange={handleAlbumDirectUpload} 
                    />
                </div>
                {allPhotos.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-stone-400 border-2 border-dashed border-stone-200 rounded-2xl">
                        <ImageIcon size={32} className="mb-2 opacity-50" />
                        <span className="font-sans text-sm">No photos yet</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                        {allPhotos.map((photo, idx) => (
                            <div key={idx} className="aspect-square rounded-2xl overflow-hidden shadow-sm border border-stone-100 group relative">
                                <img src={photo} alt={`Memory ${idx}`} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                            </div>
                        ))}
                    </div>
                )}
             </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? t('update_plan', language) : t('add', language)}>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1 font-sans">{t('time', language)}</label>
            <div className="relative">
              <Clock size={16} className="absolute left-3 top-3 text-stone-400" />
              <input 
                type="time" 
                value={newItem.time} 
                onChange={e => setNewItem({...newItem, time: e.target.value})}
                className="w-full bg-stone-50 rounded-xl p-2.5 pl-9 border border-stone-200 focus:outline-none focus:border-japan-text font-sans"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1 font-sans">{t('activity', language)}</label>
            <input 
              type="text" 
              placeholder="e.g. Visit Taipei 101"
              value={newItem.title} 
              onChange={e => setNewItem({...newItem, title: e.target.value})}
              className="w-full bg-stone-50 rounded-xl p-2.5 border border-stone-200 focus:outline-none focus:border-japan-text font-serif"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1 font-sans">{t('category', language)}</label>
            <CategoryInput
              value={newItem.category || ''}
              onChange={(val) => setNewItem({...newItem, category: val})}
              categories={availableCategories}
              customCategories={customCategories}
              onDeleteCategory={onDeleteCategory}
              placeholder="Select or type..."
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1 font-sans">{t('location', language)}</label>
            <input 
              type="text" 
              placeholder="e.g. Xinyi District"
              value={newItem.location} 
              onChange={e => setNewItem({...newItem, location: e.target.value})}
              className="w-full bg-stone-50 rounded-xl p-2.5 border border-stone-200 focus:outline-none focus:border-japan-text font-serif"
            />
          </div>
          
          {/* Photo upload section removed from modal */}

          <Button onClick={handleSave} className="w-full mt-4">{editingId ? t('update_plan', language) : t('save_plan', language)}</Button>
        </div>
      </Modal>
    </div>
  );
};
