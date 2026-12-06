import { useEffect, useState } from 'react';
import { aiService, wealthService } from '../services/services';
import AccountsTab from '../components/wealth/AccountsTab';
import NetWorthTab from '../components/wealth/NetWorthTab';
import InvestmentsTab from '../components/wealth/InvestmentsTab';
import DebtsTab from '../components/wealth/DebtsTab';
import Toast from '../components/ui/Toast';
import { useToast } from '../hooks/useToast';

const TABS = [
  { id: 'accounts', label: 'Accounts & Wallets' },
  { id: 'networth', label: 'Net Worth & Emergency Fund' },
  { id: 'investments', label: 'Investments' },
  { id: 'debts', label: 'Debts & EMIs' },
];

export default function WealthHub() {
  const [tab, setTab] = useState('accounts');
  const [accounts, setAccounts] = useState([]);
  const [netWorthData, setNetWorthData] = useState(null);
  const [investments, setInvestments] = useState([]);
  const [debts, setDebts] = useState([]);
  const [emergencyFund, setEmergencyFund] = useState(null);
  const { toast, show, dismiss } = useToast();

  async function loadAll() {
    const [acc, nw, inv, dbt, ai] = await Promise.all([
      wealthService.accounts(),
      wealthService.netWorth(),
      wealthService.investments(),
      wealthService.debts(),
      aiService.analysis(),
    ]);
    setAccounts(acc);
    setNetWorthData(nw);
    setInvestments(inv);
    setDebts(dbt);
    setEmergencyFund(ai.emergencyFund);
  }

  useEffect(() => {
    loadAll().catch(() => show('Failed to load wealth data', 'error'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Toast toast={toast} onDismiss={dismiss} />

      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Accounts, Net Worth & Wealth</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Multi-account balances, assets, investments, emergency fund, and debt payoff tracking
        </p>
      </div>

      <div role="tablist" aria-label="Wealth sections" className="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.id
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'accounts' && (
        <AccountsTab
          accounts={accounts}
          onCreate={async (d) => { await wealthService.createAccount(d); show('Account added'); loadAll(); }}
          onDelete={async (id) => { await wealthService.deleteAccount(id); show('Account deleted'); loadAll(); }}
          onTransfer={async (d) => { await wealthService.transfer(d); show('Transfer completed'); loadAll(); }}
        />
      )}
      {tab === 'networth' && (
        <NetWorthTab
          netWorthData={netWorthData}
          emergencyFund={emergencyFund}
          onCreateItem={async (d) => { await wealthService.createNetWorthItem(d); show('Item saved'); loadAll(); }}
          onDeleteItem={async (id) => { await wealthService.deleteNetWorthItem(id); show('Item deleted'); loadAll(); }}
        />
      )}
      {tab === 'investments' && (
        <InvestmentsTab
          investments={investments}
          portfolio={netWorthData?.portfolio}
          onCreate={async (d) => { await wealthService.createInvestment(d); show('Investment added'); loadAll(); }}
          onDelete={async (id) => { await wealthService.deleteInvestment(id); show('Investment deleted'); loadAll(); }}
        />
      )}
      {tab === 'debts' && (
        <DebtsTab
          debts={debts}
          onCreate={async (d) => { await wealthService.createDebt(d); show('Debt added'); loadAll(); }}
          onPay={async (id, amt) => { await wealthService.payDebt(id, amt); show('Payment recorded'); loadAll(); }}
          onDelete={async (id) => { await wealthService.deleteDebt(id); show('Debt deleted'); loadAll(); }}
        />
      )}
    </div>
  );
}
