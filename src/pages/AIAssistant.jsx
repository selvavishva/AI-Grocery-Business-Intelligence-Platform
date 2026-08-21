import React, { useState } from 'react';
import {
  Bot,
  Sparkles,
  Send,
  User,
  Key,
  TrendingUp,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { queryAIEngine } from '../utils/aiEngine';

export const AIAssistant = () => {
  const storeData = useStore();
  const { apiKey, setApiKey, storeProfile, t } = storeData;

  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'ai',
      text: `👋 Hello! I am StoreLedger AI for **${storeProfile.name}**.\nI analyze your sales registers, stock inventory, customer Khata, supplier dues, and daybook in real-time.\n\nHow can I help you today?`
    }
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(apiKey);

  const sampleQuestions = [
    "Which customer has the highest pending amount?",
    "Which vendor should I pay first?",
    "Which product gives the highest profit?",
    "Show today's business summary.",
    "What products should I restock?",
    "Give me business growth suggestions."
  ];

  const handleSend = async (textToSend = inputQuery) => {
    const q = textToSend.trim();
    if (!q || loading) return;

    setChatMessages(prev => [...prev, { sender: 'user', text: q }]);
    setInputQuery('');
    setLoading(true);

    try {
      const responseText = await queryAIEngine(q, storeData, apiKey);
      setChatMessages(prev => [...prev, { sender: 'ai', text: responseText }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { sender: 'ai', text: "Issue querying store AI engine." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col lg:flex-row gap-3">
      {/* Interactive Chat (65% Width) */}
      <div className="lg:w-7/12 flex flex-col erp-card p-3 bg-white dark:bg-slate-900 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-brand-600 flex items-center justify-center text-white font-extrabold">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1">
                Ask StoreLedger AI <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              </h3>
              <p className="text-[10px] text-slate-400">
                {apiKey ? 'OpenAI GPT-3.5 Active' : 'StoreLedger Built-in Rule Intelligence'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowKeyModal(true)}
            className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 border text-[11px] font-bold text-slate-700 dark:text-slate-300"
          >
            <Key className="w-3 h-3 inline mr-1 text-brand-600" /> {apiKey ? 'API Key Set' : 'Set OpenAI Key'}
          </button>
        </div>

        {/* Feed */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2.5 text-xs">
          {chatMessages.map((msg, idx) => (
            <div key={idx} className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'ai' && (
                <div className="w-7 h-7 rounded bg-brand-600 text-white flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}

              <div className={`p-3 rounded max-w-[85%] leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-brand-600 text-white font-bold'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border whitespace-pre-wrap'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="text-xs font-bold text-brand-600 p-1">Analyzing store registers...</div>
          )}
        </div>

        {/* Quick Sample Queries */}
        <div className="p-1.5 border-t flex items-center gap-1 overflow-x-auto text-[11px]">
          {sampleQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSend(q)}
              className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border text-slate-700 dark:text-slate-300 font-semibold whitespace-nowrap"
            >
              💬 {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="p-1.5 flex items-center gap-1.5">
          <input
            type="text"
            placeholder="Ask anything about sales, dues, stock, or profit..."
            value={inputQuery}
            onChange={e => setInputQuery(e.target.value)}
            className="erp-input flex-1 text-xs"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || loading}
            className="erp-button-primary"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Analytics Cards (35% Width) */}
      <div className="lg:w-5/12 flex flex-col gap-3 text-xs">
        <div className="erp-card p-3 bg-white dark:bg-slate-900 space-y-1">
          <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Restock Prediction
          </h4>
          <p className="text-slate-500">
            Based on current sale velocity, <strong>Ponni Boiled Rice 26kg</strong> will require reordering in 3 days.
          </p>
        </div>

        <div className="erp-card p-3 bg-white dark:bg-slate-900 space-y-1">
          <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-emerald-600" /> Profit Optimization
          </h4>
          <p className="text-slate-500">
            <strong>Idhayam Gingelly Oil 1L</strong> yields high profit margin per unit (14.5%). Keep visible near billing counter.
          </p>
        </div>
      </div>

      {/* API KEY MODAL */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-300 dark:border-slate-700 shadow-xl space-y-3 text-xs">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Set OpenAI API Key</h3>
            <input
              type="password"
              placeholder="sk-..."
              value={tempApiKey}
              onChange={e => setTempApiKey(e.target.value)}
              className="erp-input w-full font-mono"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setShowKeyModal(false)} className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 rounded font-bold">Cancel</button>
              <button onClick={() => { setApiKey(tempApiKey); setShowKeyModal(false); }} className="erp-button-primary">Save Key</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
