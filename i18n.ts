
import { Language } from './types';

export const t = (key: string, lang: Language): string => {
  const dict: Record<string, { en: string; zh: string }> = {
    // Tabs
    tab_plan: { en: 'Plan', zh: '行程' },
    tab_wallet: { en: 'Wallet', zh: '錢包' },
    tab_prep: { en: 'Prep', zh: '準備' },
    album: { en: 'Album', zh: '相簿' },

    // Headers
    trip_calendar: { en: 'Trip Calendar', zh: '行程日曆' },
    wallet_title: { en: 'Wallet', zh: '旅遊錢包' },
    prep_title: { en: 'Prep & Info', zh: '準備與資訊' },
    
    // Actions
    add: { en: 'Add', zh: '新增' },
    save_plan: { en: 'Save Plan', zh: '儲存行程' },
    update_plan: { en: 'Update Plan', zh: '更新行程' },
    add_transaction: { en: 'Add Transaction', zh: '新增交易' },
    delete: { en: 'Delete', zh: '刪除' },
    convert: { en: 'Convert', zh: '匯率轉換' },
    track: { en: 'Track', zh: '記帳' },
    add_photos: { en: 'Add Photos', zh: '新增照片' },

    // Fields
    time: { en: 'Time', zh: '時間' },
    activity: { en: 'Activity', zh: '活動' },
    category: { en: 'Category', zh: '類別' },
    location: { en: 'Location', zh: '地點' },
    amount: { en: 'Amount', zh: '金額' },
    note: { en: 'Note', zh: '備註' },
    photos: { en: 'Photos', zh: '照片' },
    
    // Categories (Defaults)
    cat_food: { en: 'Food', zh: '美食' },
    cat_sightseeing: { en: 'Sightseeing', zh: '觀光' },
    cat_transport: { en: 'Transport', zh: '交通' },
    cat_shopping: { en: 'Shopping', zh: '購物' },
    cat_accommodation: { en: 'Accommodation', zh: '住宿' },
    cat_other: { en: 'Other', zh: '其他' },

    // Weather
    clothing_advice: { en: 'Clothing Advice', zh: '穿搭建議' },
    loading_advice: { en: 'Loading advice...', zh: '讀取建議中...' },
    hourly_forecast: { en: '24-Hour Forecast', zh: '24小時天氣預報' },

    // Prep
    checklist: { en: 'Checklist', zh: '檢查清單' },
    tips: { en: 'Tips', zh: '小撇步' },
    tips_loading: { en: 'Asking AI for local secrets...', zh: '正在詢問 AI 在地秘訣...' },
    good_to_know: { en: 'Power & Voltage', zh: '電壓與插座' },
    good_to_know_desc: { en: "Taiwan uses Type A/B plugs (110V).", zh: '台灣使用 A/B 型插座 (110V)。' },
    essential_rules: { en: 'Essential Rules & Laws', zh: '重要法規與須知' },
    rule_mrt: { en: 'NO Eating/Drinking on MRT (Subway). Fine: NT$1,500+', zh: '捷運站內與車廂完全禁止飲食 (包含水)，違者罰款 NT$1,500 起。' },
    rule_pork: { en: 'Do NOT bring meat products into Taiwan. Fine: NT$200,000', zh: '嚴禁攜帶肉類製品入境 (如火腿、香腸)，違者罰款 NT$200,000。' },
    rule_visas: { en: 'Check visa requirements. Most visitors get 90-day visa-free.', zh: '請確認簽證規定，多數旅客享有90天免簽。' },
    ai_tips_title: { en: 'AI Travel Tips (Laws & Culture)', zh: 'AI 旅遊小貼士 (法律與文化)' },
    
    // Finance
    total_spent: { en: 'Total Spent', zh: '總支出' },
    recent_transactions: { en: 'Recent Transactions', zh: '近期交易' },
    no_expenses: { en: 'No expenses yet', zh: '尚無支出紀錄' },
    rate_info: { en: 'Rate: 1 USD ≈ 31.5 TWD', zh: '匯率: 1 美金 ≈ 31.5 台幣' },

    // Summary
    summary_title: { en: 'Summary', zh: '概要' },
    summary_desc: { en: 'scheduled events across', zh: '個行程活動，橫跨' },
    summary_days: { en: 'days', zh: '天' },
  };

  return dict[key]?.[lang] || key;
};

export const defaultCategories = {
  itinerary: ['Food', 'Sightseeing', 'Transport', 'Other'],
  expense: ['Food', 'Transport', 'Shopping', 'Accommodation', 'Other']
};