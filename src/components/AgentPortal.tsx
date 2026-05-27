import React from 'react';
import { Zap, Bot, Settings, Server } from 'lucide-react';

export default function AgentPortal({ agents }: { agents: any[] }) {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-slate-950 tracking-tight">Agent Ecosystem</h2>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
          <Bot className="w-4 h-4" /> Add New Agent
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {agents.map(agent => (
          <div key={agent.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${agent.type === 'gemini' ? 'bg-amber-100' : 'bg-indigo-100'}`}>
                {agent.type === 'gemini' ? <Zap className="w-6 h-6 text-amber-700" /> : <Bot className="w-6 h-6 text-indigo-700" />}
              </div>
              <span className="px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-100">Active</span>
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-950">{agent.name}</h3>
              <p className="text-sm text-slate-500">Autonomous development agent</p>
            </div>
            <div className="mt-auto flex items-center gap-2 pt-4 border-t border-slate-100">
                <button className="flex-1 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg">Configure</button>
                <button className="flex-1 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg">Logs</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
