import React from 'react';

export default function TaskBoard({ 
  tasks, 
  projectId, 
  onToggleTask, 
  onInvokeAgent,
  taskLoadingStatus,
  agentConnectionStatus,
  logs
}: { 
  tasks: any[], 
  projectId: string, 
  onToggleTask: (id: string, status: string) => void, 
  onInvokeAgent: (id: string, task: string) => void,
  taskLoadingStatus: Record<string, boolean>,
  agentConnectionStatus: 'idle' | 'connecting' | 'connected' | 'error',
  logs: { timestamp: Date, message: string }[]
}) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-950">AI Project Guide</h2>
          <span className="text-sm font-semibold text-slate-500">{progress}% Complete</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2.5">
          <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" style={{width: `${progress}%`}}></div>
        </div>
      </div>
      <div className="grid gap-6">
        {['Backend', 'Frontend', 'Database', 'Infrastructure'].map(layer => (
          <div key={layer} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-950 mb-4">{layer}</h3>
            <div className="space-y-2">
              {tasks.filter(t => t.layer === layer).map(task => (
                <div key={task.id} className="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" checked={task.status === 'completed'} onChange={() => onToggleTask(task.id, task.status)} />
                    <span className={task.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-800'}>
                      {task.task}
                    </span>
                  </div>
                  <button 
                    onClick={() => onInvokeAgent(task.id, task.task)} 
                    disabled={taskLoadingStatus[task.id] || agentConnectionStatus === 'connecting'}
                    className={`text-xs px-3 py-1.5 rounded transition flex items-center gap-2 ${
                      taskLoadingStatus[task.id] 
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200'
                    }`}
                  >
                    {taskLoadingStatus[task.id] ? 'Building...' : `Build`}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
        {logs.length > 0 && (
          <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl shadow-sm">
            <h3 className="font-bold text-white mb-4">Build Logs</h3>
            <div className="space-y-2 text-xs font-mono">
              {logs.map((log, i) => (
                <div key={i}>
                  [{log.timestamp.toLocaleTimeString()}] {log.message}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
