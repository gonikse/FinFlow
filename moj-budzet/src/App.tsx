import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Expense {
  id: number;
  amount: number;
  category: string;
  date: string;
  desc: string;
}

type Language = 'en' | 'pl';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#a1a1aa'];
const CATEGORY_KEYS = ['food', 'transport', 'housing', 'entertainment', 'health', 'other'] as const;

const translations = {
  en: {
    appTitle: "Expense Tracker",
    loginTitle: "Home Budget",
    loginSubtitle: "Sign in to manage your expenses",
    loginInputPlaceholder: "e.g. John Doe",
    loginLabel: "Your Name",
    loginButton: "Get Started",
    welcome: "Welcome",
    logout: "Logout",
    newExpense: "New Expense",
    amountLabel: "Amount",
    categoryLabel: "Category",
    dateLabel: "Date",
    descLabel: "Description (optional)",
    descPlaceholder: "e.g. Groceries",
    addExpenseBtn: "Add to history",
    chartTitle: "Expense Structure",
    totalSpent: "Total Spent",
    noDataTitle: "No data",
    noDataDesc: "Add your first expense to see the chart.",
    historyTitle: "Expense History",
    downloadCsv: "Download CSV",
    thDate: "Date",
    thCategory: "Category",
    thDesc: "Description",
    thAmount: "Amount",
    thAction: "Action",
    delete: "Delete",
    emptyHistory: "History is empty.",
    noDesc: "No description",
    alertFill: "Please provide amount and date!",
    footer: "Simple Expense Tracker | Tailwind CSS v4 + Vite",
    categories: {
      food: "Food",
      transport: "Transport",
      housing: "Housing",
      entertainment: "Entertainment",
      health: "Health",
      other: "Other"
    }
  },
  pl: {
    appTitle: "Tracker Wydatków",
    loginTitle: "Domowy Budżet",
    loginSubtitle: "Zaloguj się, aby zarządzać wydatkami",
    loginInputPlaceholder: "np. Jan Kowalski",
    loginLabel: "Twój Login / Imię",
    loginButton: "Rozpocznij",
    welcome: "Witaj",
    logout: "Wyloguj",
    newExpense: "Nowy Wydatek",
    amountLabel: "Kwota",
    categoryLabel: "Kategoria",
    dateLabel: "Data",
    descLabel: "Opis (opcjonalny)",
    descPlaceholder: "np. Zakupy w Biedronce",
    addExpenseBtn: "Dodaj do historii",
    chartTitle: "Struktura Wydatków",
    totalSpent: "Suma całkowita",
    noDataTitle: "Brak danych",
    noDataDesc: "Dodaj pierwszy wydatek, aby zobaczyć wykres.",
    historyTitle: "Historia Wydatków",
    downloadCsv: "Pobierz CSV",
    thDate: "Data",
    thCategory: "Kategoria",
    thDesc: "Opis",
    thAmount: "Kwota",
    thAction: "Akcja",
    delete: "Usuń",
    emptyHistory: "Historia jest pusta.",
    noDesc: "Brak opisu",
    alertFill: "Podaj kwotę i datę!",
    footer: "Prosty Tracker Wydatków | Tailwind CSS v4 + Vite",
    categories: {
      food: "Jedzenie",
      transport: "Transport",
      housing: "Mieszkanie",
      entertainment: "Rozrywka",
      health: "Zdrowie",
      other: "Inne"
    }
  }
};

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [user, setUser] = useState<string | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loginInput, setLoginInput] = useState<string>('');
  
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>(CATEGORY_KEYS[0]);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [desc, setDesc] = useState<string>('');

  const t = translations[lang];
  const currency = "PLN";

  useEffect(() => {
    const savedUser = localStorage.getItem('budget_user');
    const savedExpenses = localStorage.getItem('budget_expenses');
    const savedLang = localStorage.getItem('budget_lang') as Language;
    
    if (savedUser) setUser(savedUser);
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
    if (savedLang && (savedLang === 'en' || savedLang === 'pl')) setLang(savedLang);
  }, []);

  const toggleLanguage = () => {
    const newLang = lang === 'en' ? 'pl' : 'en';
    setLang(newLang);
    localStorage.setItem('budget_lang', newLang);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginInput.trim() !== '') {
      setUser(loginInput);
      localStorage.setItem('budget_user', loginInput);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('budget_user');
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !date) return alert(t.alertFill);

    const newExpense: Expense = {
      id: Date.now(),
      amount: parseFloat(amount),
      category,
      date,
      desc
    };

    const updatedExpenses = [newExpense, ...expenses];
    setExpenses(updatedExpenses);
    localStorage.setItem('budget_expenses', JSON.stringify(updatedExpenses));

    setAmount('');
    setDesc('');
  };

  const handleDelete = (id: number) => {
    const updatedExpenses = expenses.filter(exp => exp.id !== id);
    setExpenses(updatedExpenses);
    localStorage.setItem('budget_expenses', JSON.stringify(updatedExpenses));
  };

  const exportToCSV = () => {
    const headers = `${t.thDate},${t.thCategory},${t.thDesc},${t.thAmount}\n`;
    const rows = expenses.map(e => {
      const translatedCat = t.categories[e.category as keyof typeof t.categories] || e.category;
      return `${e.date},${translatedCat},"${e.desc}",${e.amount}`;
    }).join("\n");
    const csvContent = "\uFEFF" + headers + rows;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `budget_${user}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const chartData = expenses.reduce((acc: {name: string, value: number}[], current) => {
    const translatedName = t.categories[current.category as keyof typeof t.categories] || current.category;
    const existingCategory = acc.find(item => item.name === translatedName);
    
    if (existingCategory) {
      existingCategory.value += current.amount;
    } else {
      acc.push({ name: translatedName, value: current.amount });
    }
    return acc;
  }, []).sort((a, b) => b.value - a.value);

  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  const inputClass = "w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition bg-white";
  const btnPrimary = "px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition duration-150 shadow-sm hover:shadow active:scale-[0.98] cursor-pointer";
  const cardClass = "bg-white p-7 rounded-2xl shadow-sm border border-slate-100";

  const LanguageSwitcher = () => (
    <button 
      onClick={toggleLanguage}
      className="px-3 py-1.5 text-xs font-bold rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
    >
      {lang === 'en' ? 'PL' : 'EN'}
    </button>
  );

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900 relative">
        <div className="absolute top-6 right-6">
          <LanguageSwitcher />
        </div>
        
        <div className="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl border border-slate-100">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl mb-4 text-3xl font-bold">zł</div>
            <h1 className="text-3xl font-extrabold tracking-tight">{t.loginTitle}</h1>
            <p className="text-slate-500 mt-2">{t.loginSubtitle}</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t.loginLabel}</label>
              <input 
                type="text" 
                placeholder={t.loginInputPlaceholder} 
                value={loginInput} 
                onChange={(e) => setLoginInput(e.target.value)} 
                className={inputClass}
              />
            </div>
            <button type="submit" className={`${btnPrimary} w-full`}>{t.loginButton}</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <nav className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center justify-center w-10 h-10 bg-indigo-600 text-white rounded-xl text-xl font-bold">zł</div>
            <h1 className="text-2xl font-bold tracking-tight hidden sm:block">{t.appTitle}</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-600 hidden md:block">{t.welcome}, <strong className="text-slate-900 font-semibold">{user}</strong></span>
            <LanguageSwitcher />
            <button onClick={handleLogout} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer">
              {t.logout}
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 md:p-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          <div className={`${cardClass} lg:col-span-1`}>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span className="text-indigo-500">+</span> {t.newExpense}
            </h3>
            <form onSubmit={handleAddExpense} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.amountLabel} ({currency})</label>
                <input type="number" step="0.01" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.categoryLabel}</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
                  {CATEGORY_KEYS.map(key => (
                    <option key={key} value={key}>{t.categories[key]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.dateLabel}</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.descLabel}</label>
                <input type="text" placeholder={t.descPlaceholder} value={desc} onChange={(e) => setDesc(e.target.value)} className={inputClass} />
              </div>
              <button type="submit" className={`${btnPrimary} w-full`}>{t.addExpenseBtn}</button>
            </form>
          </div>

          <div className={`${cardClass} lg:col-span-2 min-h-full`}>
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-bold">{t.chartTitle}</h3>
                <div className="text-right">
                    <p className="text-sm text-slate-500">{t.totalSpent}</p>
                    <p className="text-3xl font-extrabold text-indigo-600">
                      {totalSpent.toFixed(2)} <span className="text-xl font-bold text-indigo-400">{currency}</span>
                    </p>
                </div>
            </div>
            
            {expenses.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50 mt-4">
                <div className="text-6xl mb-4">📊</div>
                <p className="text-slate-600 font-medium">{t.noDataTitle}</p>
                <p className="text-slate-500 text-sm mt-1">{t.noDataDesc}</p>
              </div>
            ) : (
              <div className="w-full h-80 pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                    <Pie 
                        data={chartData} 
                        cx="50%" cy="50%" 
                        innerRadius={70}
                        outerRadius={110} 
                        paddingAngle={3}
                        fill="#8884d8" dataKey="value" 
                        label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                        className="focus:outline-none"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip 
                        contentStyle={{border: 'none', borderRadius: '12px', padding: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                        formatter={(value: number) => [`${value.toFixed(2)} ${currency}`, t.thAmount]} 
                    />
                    <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className={cardClass}>
          <div className="flex items-center justify-between mb-6 gap-4">
            <h3 className="text-xl font-bold">{t.historyTitle}</h3>
            <button 
                onClick={exportToCSV} 
                className="px-4 py-2 bg-emerald-50 text-emerald-700 font-semibold rounded-lg hover:bg-emerald-100 transition flex items-center gap-2 text-sm disabled:opacity-50 cursor-pointer"
                disabled={expenses.length === 0}
            >
              📥 {t.downloadCsv}
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-slate-100">
                <tr>
                  <th className="p-4 text-sm font-semibold text-slate-600">{t.thDate}</th>
                  <th className="p-4 text-sm font-semibold text-slate-600">{t.thCategory}</th>
                  <th className="p-4 text-sm font-semibold text-slate-600">{t.thDesc}</th>
                  <th className="p-4 text-sm font-semibold text-slate-600 text-right">{t.thAmount}</th>
                  <th className="p-4 text-sm font-semibold text-slate-600 text-center">{t.thAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4 text-slate-600 whitespace-nowrap">{exp.date}</td>
                    <td className="p-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                            {t.categories[exp.category as keyof typeof t.categories] || exp.category}
                        </span>
                    </td>
                    <td className="p-4 text-slate-800">{exp.desc || <span className="text-slate-400 italic">{t.noDesc}</span>}</td>
                    <td className="p-4 text-right text-base font-semibold text-slate-950 whitespace-nowrap">{exp.amount.toFixed(2)} {currency}</td>
                    <td className="p-4 text-center">
                      <button onClick={() => handleDelete(exp.id)} className="text-sm text-red-500 hover:text-red-700 hover:underline font-medium p-1 cursor-pointer">
                        {t.delete}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {expenses.length === 0 && (
                <p className="text-center py-10 text-slate-500">{t.emptyHistory}</p>
            )}
          </div>
        </div>

      </main>

      <footer className="py-10 text-center text-sm text-slate-400 border-t border-slate-100 mt-10">
        {t.footer}
      </footer>
    </div>
  );
}