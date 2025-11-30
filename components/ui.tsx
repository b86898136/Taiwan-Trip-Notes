import React, { useState, useRef, useEffect } from 'react';
import { Languages, X } from 'lucide-react';

export const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <div onClick={onClick} className={`bg-white rounded-2xl shadow-sm border border-stone-100 p-4 ${className}`}>
    {children}
  </div>
);

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' }> = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyle = "px-4 py-2 rounded-xl font-medium transition-all active:scale-95 flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-japan-text text-white hover:bg-stone-700",
    secondary: "bg-stone-100 text-stone-600 hover:bg-stone-200",
    danger: "bg-red-50 text-red-500 border border-red-100"
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-xl animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-japan-text">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-stone-100 text-stone-400">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick} 
    className={`flex-1 flex flex-col items-center justify-center py-2 transition-colors ${active ? 'text-japan-text' : 'text-stone-400'}`}
  >
    <div className={`transition-transform duration-300 ${active ? 'scale-110 mb-1' : 'scale-100 mb-1'}`}>
      {icon}
    </div>
    <span className="text-[10px] font-medium tracking-wide">{label}</span>
  </button>
);

export const LanguageToggle: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button 
    onClick={onClick}
    className="w-8 h-8 rounded-full bg-stone-100 text-stone-600 flex items-center justify-center hover:bg-stone-200 transition-colors"
  >
    <Languages size={16} />
  </button>
);

export const SegmentedControl: React.FC<{
  options: { value: string; label: string }[];
  value: string;
  onChange: (val: any) => void;
}> = ({ options, value, onChange }) => (
  <div className="flex bg-stone-100 p-1.5 rounded-2xl w-full">
    {options.map((opt) => (
      <button
        key={opt.value}
        onClick={() => onChange(opt.value)}
        className={`flex-1 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
          value === opt.value
            ? 'bg-white text-japan-text shadow-sm scale-100'
            : 'text-stone-400 hover:text-stone-500 scale-95'
        }`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

export const CategoryInput: React.FC<{
  value: string;
  onChange: (val: string) => void;
  categories: string[];
  customCategories: string[];
  onDeleteCategory: (cat: string) => void;
  placeholder?: string;
}> = ({ value, onChange, categories, customCategories, onDeleteCategory, placeholder }) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCategories = categories.filter(c => 
    c.toLowerCase().includes(value.toLowerCase())
  );

  return (
    <div className="relative" ref={wrapperRef}>
      <input 
        type="text" 
        value={value} 
        onChange={e => {
          onChange(e.target.value);
          setShowSuggestions(true);
        }}
        onFocus={() => setShowSuggestions(true)}
        className="w-full bg-stone-50 rounded-xl p-2.5 border border-stone-200 focus:outline-none focus:border-japan-text"
        placeholder={placeholder}
      />
      {showSuggestions && (filteredCategories.length > 0 || value) && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-stone-100 rounded-xl shadow-lg max-h-48 overflow-y-auto">
          {filteredCategories.map(cat => {
            const isCustom = customCategories.includes(cat);
            return (
              <div key={cat} className="flex items-center justify-between px-3 py-2 hover:bg-stone-50 cursor-pointer group">
                <span className="flex-1" onClick={() => {
                  onChange(cat);
                  setShowSuggestions(false);
                }}>{cat}</span>
                {isCustom && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCategory(cat);
                    }}
                    className="p-1 text-stone-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            );
          })}
          {!filteredCategories.includes(value) && value && (
            <div 
              className="px-3 py-2 text-japan-accent italic hover:bg-stone-50 cursor-pointer border-t border-stone-100"
              onClick={() => setShowSuggestions(false)}
            >
              Use "{value}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};