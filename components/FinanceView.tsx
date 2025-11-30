
import React, { useState, useMemo } from 'react';
import { ExpenseItem, Language } from '../types';
import { Card, Button, Modal, CategoryInput, LanguageToggle, SegmentedControl } from './ui';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { ArrowRightLeft, DollarSign, Plus } from 'lucide-react';
import { t, defaultCategories } from '../i18n';

interface Props {
  expenses: ExpenseItem[];
  setExpenses: React.Dispatch<React.SetStateAction<ExpenseItem[]>>;
  language: Language;
  customCategories: string[];
  onAddCategory: (cat: string) => void;
  onDeleteCategory: (cat: string) => void;
  toggleLanguage: () => void;
}

const EXCHANGE_RATE = 31.5; // Approx 1 USD = 31.5 TWD

const COLORS = ['#8E9A8E', '#D88F88', '#E6C68D', '#9BB7D4', '#B8B8B8', '#9F9F9F', '#7A6B63'];

export const FinanceView: React.FC<Props> = ({ expenses, setExpenses, language, customCategories, onAddCategory, onDeleteCategory, toggleLanguage }) => {
  const [activeTab, setActiveTab] = useState<'EXPENSE' | 'CONVERT'>('EXPENSE');

  // Converter State
  const [amount, setAmount] = useState<string>('');
  const [direction, setDirection] = useState<'USD_TO_TWD' | 'TWD_TO_USD'>('USD_TO_TWD');

  // Expense State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newExpense, setNewExpense] = useState<Partial<ExpenseItem>>({
    amount: 0,
    category: 'Food',
    currency: 'TWD',
    note: ''
  });

  const allCategories = Array.from(new Set([...defaultCategories.expense, ...customCategories]));

  // Suggestions for chips
  const quickCategories = ['Food', 'Transport', 'Shopping', 'Tickets'];

  const convertedValue = useMemo(() => {
    const val = parseFloat(amount);
    if (isNaN(val)) return '0';
    return direction === 'USD_TO_TWD' 
      ? (val * EXCHANGE_RATE).toFixed(0) 
      : (val / EXCHANGE_RATE).toFixed(2);
  }, [amount, direction]);

  const handleAddExpense = () => {
    if (newExpense.amount && newExpense.amount > 0) {
      const category = newExpense.category || 'Other';
      setExpenses(prev => [...prev, {
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
        amount: Number(newExpense.amount),
        currency: newExpense.currency as any,
        category: category,
        note: newExpense.note || ''
      }]);
      
      if (!defaultCategories.expense.includes(category) && !customCategories.includes(category)) {
        onAddCategory(category);
      }

      setIsModalOpen(false);
      setNewExpense({ amount: 0, category: 'Food', currency: 'TWD', note: '' });
    }
  };

  const chartData = useMemo(() => {
    const data: {[key: string]: number} = {};
    expenses.forEach(e => {
      // Normalize to TWD for chart
      const val = e.currency === 'USD' ? e.amount * EXCHANGE_RATE : e.amount;
      data[e.category] = (data[e.category] || 0) + val;
    });
    return Object.keys(data).map(key => ({ name: key, value: data[key] }));
  }, [expenses]);

  const totalSpentTWD = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="p-4 pb-24 space-y-6">
       <header className="px-2 pt-4 space-y-4">
        <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-japan-text font-serif">{t('wallet_title', language)}</h1>
            <LanguageToggle onClick={toggleLanguage} />
        </div>
        <SegmentedControl
            options={[
                { value: 'EXPENSE', label: t('track', language) },
                { value: 'CONVERT', label: t('convert', language) },
            ]}
            value={activeTab}
            onChange={(val) => setActiveTab(val as any)}
        />
      </header>

      {activeTab === 'CONVERT' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Card className="py-12 flex flex-col items-center gap-6">
            <div className="text-center w-full">
               <label className="text-stone-400 text-sm font-bold mb-2 block font-sans">{direction === 'USD_TO_TWD' ? 'USD ($)' : 'TWD (NT$)'}</label>
               <input 
                type="number" 
                inputMode="decimal"
                value={amount}
                placeholder="0"
                onChange={e => setAmount(e.target.value)}
                className="text-5xl font-bold text-japan-text text-center w-full bg-transparent focus:outline-none placeholder:text-stone-200 font-sans"
               />
            </div>

            <button 
              onClick={() => setDirection(prev => prev === 'USD_TO_TWD' ? 'TWD_TO_USD' : 'USD_TO_TWD')}
              className="bg-stone-100 p-4 rounded-full text-stone-500 hover:bg-stone-200 transition-colors"
            >
              <ArrowRightLeft size={24} />
            </button>

            <div className="text-center w-full">
               <label className="text-stone-400 text-sm font-bold mb-2 block font-sans">{direction === 'USD_TO_TWD' ? 'TWD (NT$)' : 'USD ($)'}</label>
               <div className="text-5xl font-bold text-japan-accent font-sans">
                 {convertedValue}
               </div>
            </div>
            
            <p className="text-xs text-stone-400 mt-4 font-sans">{t('rate_info', language)}</p>
          </Card>
        </div>
      )}

      {activeTab === 'EXPENSE' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
           {/* Chart */}
           <Card className="h-64 flex flex-col items-center justify-center relative overflow-hidden">
             <div className="absolute top-4 left-4">
               <p className="text-xs text-stone-400 uppercase font-bold font-sans">{t('total_spent', language)}</p>
               <p className="text-2xl font-bold text-japan-text font-sans">NT$ {totalSpentTWD.toLocaleString()}</p>
             </div>
             {chartData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={chartData}
                     cx="50%"
                     cy="50%"
                     innerRadius={60}
                     outerRadius={80}
                     paddingAngle={5}
                     dataKey="value"
                   >
                     {chartData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                     ))}
                   </Pie>
                   <Tooltip />
                   <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontFamily: '"Zen Maru Gothic", sans-serif' }} />
                 </PieChart>
               </ResponsiveContainer>
             ) : (
               <div className="text-stone-300 flex flex-col items-center">
                 <DollarSign size={48} className="mb-2 opacity-50" />
                 <span className="font-serif">{t('no_expenses', language)}</span>
               </div>
             )}
           </Card>

           {/* List */}
           <div className="space-y-3">
            <div className="flex justify-between items-center px-1">
              <h3 className="font-bold text-japan-text font-serif">{t('recent_transactions', language)}</h3>
              <button onClick={() => setIsModalOpen(true)} className="text-xs bg-japan-text text-white px-3 py-1.5 rounded-full flex items-center gap-1">
                <Plus size={12} /> {t('add', language)}
              </button>
            </div>
            
            {expenses.slice().reverse().map(item => (
              <Card key={item.id} className="flex justify-between items-center py-3">
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 font-bold text-xs font-serif">
                      {item.category[0]}
                   </div>
                   <div>
                     <p className="font-bold text-japan-text font-serif">{item.note || item.category}</p>
                     <p className="text-xs text-stone-400 font-sans">{item.date}</p>
                   </div>
                 </div>
                 <div className="text-right">
                   <p className="font-bold text-japan-text font-sans">
                     {item.currency === 'USD' ? '$' : 'NT$'} {item.amount}
                   </p>
                   <button 
                    onClick={() => setExpenses(prev => prev.filter(e => e.id !== item.id))}
                    className="text-xs text-red-300 hover:text-red-500 mt-1 font-sans"
                   >
                     {t('delete', language)}
                   </button>
                 </div>
              </Card>
            ))}
           </div>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={t('add_transaction', language)}>
        <div className="space-y-4">
          <div>
             <label className="block text-xs font-bold text-stone-500 uppercase mb-1 font-sans">{t('amount', language)}</label>
             <div className="flex gap-2">
               <select 
                  value={newExpense.currency}
                  onChange={e => setNewExpense({...newExpense, currency: e.target.value as any})}
                  className="bg-stone-100 rounded-xl px-3 font-bold text-stone-600 focus:outline-none font-sans"
               >
                 <option value="TWD">NT$</option>
                 <option value="USD">$</option>
               </select>
               <input 
                 type="number" 
                 inputMode="decimal"
                 value={newExpense.amount || ''}
                 onChange={e => setNewExpense({...newExpense, amount: parseFloat(e.target.value)})}
                 className="flex-1 bg-stone-50 rounded-xl p-3 border border-stone-200 focus:outline-none focus:border-japan-text font-mono text-lg"
                 placeholder="0.00"
               />
             </div>
          </div>
          <div>
             <label className="block text-xs font-bold text-stone-500 uppercase mb-1 font-sans">{t('category', language)}</label>
             <CategoryInput
                value={newExpense.category || ''}
                onChange={(val) => setNewExpense({...newExpense, category: val})}
                categories={allCategories}
                customCategories={customCategories}
                onDeleteCategory={onDeleteCategory}
                placeholder="Select or type..."
             />
             <div className="flex gap-2 mt-2 flex-wrap">
                 {quickCategories.map(cat => (
                     <button
                        key={cat}
                        onClick={() => setNewExpense({...newExpense, category: cat})}
                        className="text-xs bg-stone-100 text-stone-600 px-3 py-1 rounded-full hover:bg-stone-200 transition-colors"
                     >
                         {cat}
                     </button>
                 ))}
             </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1 font-sans">{t('note', language)}</label>
            <input 
              type="text" 
              value={newExpense.note}
              onChange={e => setNewExpense({...newExpense, note: e.target.value})}
              placeholder="e.g. Bubble Tea"
              className="w-full bg-stone-50 rounded-xl p-3 border border-stone-200 focus:outline-none focus:border-japan-text font-serif"
            />
          </div>
          <Button onClick={handleAddExpense} className="w-full mt-4">{t('add_transaction', language)}</Button>
        </div>
      </Modal>
    </div>
  );
};