import { useState } from 'react';
import { Bot, Send, User as UserIcon } from 'lucide-react';
import { aiService } from '../../services/services';

const SAMPLE_QUESTIONS = [
  'How much did I spend on Food last month?',
  'Which category has the highest expenses?',
  'Can I afford a purchase of 10000?',
  'How much should I save every month to reach my goal?',
  'What is my net worth?',
];

export default function FinancialChatbot() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I analyze your personal ledger privately on your server. Ask me about category spending, affordability, goals, subscriptions, or net worth.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  async function ask(questionText) {
    const q = (questionText ?? input).trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    if (!questionText) setInput('');
    setLoading(true);
    try {
      const res = await aiService.chat(q);
      setMessages((prev) => [...prev, { role: 'assistant', text: res.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Sorry, I could not query your financial data right now.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col h-[500px]">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
          <Bot className="w-5 h-5 text-white" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Smart Financial Assistant</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Private natural-language queries over your records</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex items-start gap-2.5 ${m.role === 'user' ? 'justify-end' : ''}`}>
            {m.role === 'assistant' && (
              <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
              </div>
            )}
            <div
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
              }`}
            >
              {m.text}
            </div>
            {m.role === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                <UserIcon className="w-4 h-4 text-slate-700 dark:text-slate-200" aria-hidden="true" />
              </div>
            )}
          </div>
        ))}
        {loading && <p className="text-xs text-slate-400 italic">Analyzing your records...</p>}
      </div>

      <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
        {SAMPLE_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => ask(q)}
            className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-slate-600 dark:text-slate-300 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        className="p-3 border-t border-slate-100 dark:border-slate-800 flex gap-2"
      >
        <label htmlFor="chatbot-input" className="sr-only">Ask financial assistant</label>
        <input
          id="chatbot-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about spending, affordability, or goals..."
          className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-lg inline-flex items-center gap-1.5 text-sm font-medium"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          Ask
        </button>
      </form>
    </div>
  );
}
