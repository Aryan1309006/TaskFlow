import { useState } from 'react';
import { User, Settings as SettingsIcon } from 'lucide-react';
import Profile from './Profile';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="-mb-px flex gap-6" aria-label="Settings tabs">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-medium ${
              activeTab === 'profile'
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <User className="h-4 w-4" />
            Profile
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-medium ${
              activeTab === 'general'
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <SettingsIcon className="h-4 w-4" />
            General
          </button>
        </nav>
      </div>

      {activeTab === 'profile' ? (
        <Profile />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-medium text-slate-900 dark:text-slate-100">
            General Settings
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Theme preferences can be toggled from the top navigation bar.
          </p>
        </div>
      )}
    </div>
  );
};

export default Settings;
