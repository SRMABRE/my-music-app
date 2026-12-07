import React from 'react';
import { Home, Search, Library, Shield, Music } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'library', label: 'Library', icon: Library },
    { id: 'admin', label: 'Admin', icon: Shield },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-slate-950 border-r border-slate-800/80 p-6 h-screen sticky top-0">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 bg-gradient-to-tr from-rose-500 to-purple-600 rounded-2xl shadow-lg shadow-rose-500/30">
          <Music className="text-white w-5 h-5" />
        </div>
        <h1 className="text-xl font-extrabold bg-gradient-to-r from-rose-400 to-purple-400 bg-clip-text text-transparent">
          AuraMusic
        </h1>
      </div>

      <nav className="space-y-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl font-medium text-sm transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-rose-500/20 to-purple-600/10 text-rose-400 border border-rose-500/30 shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
              }`}
            >
              <Icon size={18} /> {tab.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
