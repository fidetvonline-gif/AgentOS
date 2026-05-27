import React, { useState } from 'react';
import { Key } from 'lucide-react';

export default function Settings({ apiKey, setApiKey }: { apiKey: string, setApiKey: (key: string) => void }) {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h2 className="text-2xl font-bold text-slate-950">Agent Settings</h2>
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <Key className="w-5 h-5 text-emerald-600" />
          <h3 className="font-bold text-slate-950">External Agent API Key</h3>
        </div>
        <p className="text-sm text-slate-600">
          Configure the API key to connect AgentOS with external AI agent builders for automated development workflows.
        </p>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Enter External Agent API Key"
          className="w-full p-3 border border-slate-300 rounded-xl focus:ring-emerald-500 focus:border-emerald-500"
        />
        <button className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl shadow-lg hover:bg-emerald-700 transition">
          Save Settings
        </button>
      </div>
    </div>
  );
}
