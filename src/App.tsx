/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { Zap, Share2, ArrowRight, Save, Clipboard, Download, Trash2, Layout, FileJson, FileText, FileType, Settings as SettingsIcon, Bot } from 'lucide-react';
import jsPDF from 'jspdf';
import TaskBoard from './components/TaskBoard';
import Settings from './components/Settings';
import AgentPortal from './components/AgentPortal';

export default function App() {
  const [projectName, setProjectName] = useState('Untitled Project');
  const [idea, setIdea] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('PRD Preview');
  const [history, setHistory] = useState<any[]>([]);
  const [currentDocument, setCurrentDocument] = useState<any | null>(null);
  const [logs, setLogs] = useState<{ timestamp: Date, message: string }[]>([]);
  const [agents, setAgents] = useState<{ id: string, name: string, type: 'gemini' | 'other', apiKey: string }[]>([
    { id: 'gemini-0', name: 'Default Gemini Agent', type: 'gemini', apiKey: '' }
  ]);
  const [selectedAgentId, setSelectedAgentId] = useState('gemini-0');
  const [taskLoadingStatus, setTaskLoadingStatus] = useState<Record<string, boolean>>({});
  const [agentConnectionStatus, setAgentConnectionStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');

  const projectId = 'proj_1';
  const tabs = ['PRD Preview', 'Tasks', 'Agent Portal', 'Settings'];
  const lastSavedResult = useRef('');
  const [tasks, setTasks] = useState<any[]>([]);

  const wordCount = result.trim().split(/\s+/).filter(Boolean).length;
  const readTime = Math.ceil(wordCount / 200);
  const complexity = (result.length / (wordCount || 1)) > 6 ? "High" : "Standard";

  const cleanText = (text: string) => {
    return text
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/#/g, '')
      .trim();
  };

  const fetchHistory = async () => {
    try {
      const response = await fetch(`/api/documents/${projectId}`);
      const data = await response.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setHistory([]);
    }
  };

  useEffect(() => {
    if (activeTab === 'History') {
      fetchHistory();
    } else if (activeTab === 'Tasks') {
      fetchTasks();
    }
  }, [activeTab]);

  const fetchTasks = async () => {
    try {
      const response = await fetch(`/api/tasks/${projectId}`);
      const data = await response.json();
      if (data.length === 0 && result) {
          generateTasks();
      } else {
        setTasks(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error(error);
      setTasks([]);
    }
  };

  const toggleTaskStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    try {
      await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchTasks();
    } catch (error) {
      console.error(error);
    }
  };

  const addLog = (message: string) => {
    setLogs(prev => [...prev, { timestamp: new Date(), message }]);
  };

  const invokeAgent = async (taskId: string, taskDescription: string) => {
    setTaskLoadingStatus(prev => ({ ...prev, [taskId]: true }));
    setAgentConnectionStatus('connecting');
    addLog(`Initiating build for task: ${taskDescription} using agent ${selectedAgentId}`);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      setAgentConnectionStatus('connected');
      addLog(`Build completed for task: ${taskDescription}`);
    } catch (error) {
      console.error(error);
      setAgentConnectionStatus('error');
      addLog(`Error building task: ${taskDescription}`);
    } finally {
      setTaskLoadingStatus(prev => ({ ...prev, [taskId]: false }));
    }
  };

  const generateTasks = async () => {
    try {
      const response = await fetch('/api/tasks/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prd_content: result }),
      });
      const generatedTasks = await response.json();
      
      // Save all generated tasks to DB
      for (const t of generatedTasks) {
        await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ project_id: projectId, ...t }),
        });
      }
      fetchTasks();
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      if (result && result !== lastSavedResult.current) {
        saveDocument();
        lastSavedResult.current = result;
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [result]);

  const generateRequirements = async () => {
    setLoading(true);
    setResult('Generating...');
    try {
      const response = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: `Generate a comprehensive PRD for: ${idea}. Do not use markdown like bolding or hashtags. Just plain text.` }),
      });
      const data = await response.json();
      setResult(data.text || 'No content generated.');
    } catch (error) {
      console.error(error);
      setResult('Failed to generate requirements.');
    } finally {
      setLoading(false);
    }
  };

  const deleteDocument = async (id: string) => {
    try {
      await fetch(`/api/documents/${id}`, { method: 'DELETE' });
      fetchHistory();
    } catch (error) {
      console.error(error);
    }
  };

  const saveDocument = async () => {
    try {
      const payload = { 
        project_id: projectId, 
        document_type: 'PRD', 
        content: result, 
        version: (currentDocument?.version || 0) + 1,
        parent_id: currentDocument?.id || null 
      };
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      alert('Document saved!');
      setCurrentDocument(data[0]);
      fetchHistory();
    } catch (error) {
      console.error(error);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cleanText(result));
    alert('Copied!');
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text(cleanText(result), 10, 10, { maxWidth: 180 });
    doc.save('prd.pdf');
  };

  const exportJSON = () => {
    const jsonBlob = new Blob([JSON.stringify({ projectName, content: result }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(jsonBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${projectName.toLowerCase().replace(/\s+/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportMarkdown = () => {
    const mdBlob = new Blob([`# ${projectName}\n\n${result}`], { type: 'text/markdown' });
    const url = URL.createObjectURL(mdBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${projectName.toLowerCase().replace(/\s+/g, '-')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-white flex flex-col shrink-0 border-r border-slate-200">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-950">AgentOS</span>
              <p className="text-[10px] text-indigo-600 font-semibold uppercase tracking-widest">Fidetvmedia</p>
            </div>
          </div>

          <nav className="space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">Workspace</div>
            {tabs.map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-full text-left px-4 py-3 rounded-lg font-medium transition ${
                  activeTab === tab 
                    ? 'bg-indigo-50 text-indigo-700' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-white">
        {/* Header */}
        <header className="h-20 bg-white flex items-center justify-between px-10 border-b border-slate-200">
          <div className="flex items-center gap-2">
			<Layout className="w-5 h-5 text-slate-400" />
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{activeTab}</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition" onClick={copyToClipboard} title="Copy to clipboard"><Clipboard className="w-5 h-5"/></button>
            <button className="p-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition" onClick={exportPDF} title="Download PDF"><FileType className="w-5 h-5"/></button>
            <button className="p-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition" onClick={exportMarkdown} title="Download Markdown"><FileText className="w-5 h-5"/></button>
            <button className="p-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition" onClick={exportJSON} title="Download JSON"><FileJson className="w-5 h-5"/></button>
            <button className="px-6 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-lg shadow-sm hover:bg-indigo-700 transition flex items-center gap-2" onClick={saveDocument}><Save className="w-4 h-4"/> Save</button>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 flex overflow-hidden">
          {/* AI Intelligence Column */}
          <section className="w-[450px] border-r border-slate-200 flex flex-col bg-slate-50">
            <div className="p-8 overflow-y-auto flex-1">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div>
                  <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2">Project Name</p>
                  <input
                    type="text"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-sm"
                    placeholder="Enter project name..."
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2">Project Concept</p>
                  <textarea
                    className="w-full h-48 p-5 bg-slate-50 border-none rounded-xl focus:ring-1 focus:ring-emerald-500 outline-none text-sm leading-relaxed"
                    placeholder="Describe your startup idea..."
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                  />
                </div>
                <button
                  disabled={loading}
                  onClick={generateRequirements}
                  className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition flex items-center justify-center gap-3 disabled:opacity-50 shadow-sm"
                >
                  {loading ? 'Analyzing...' : 'Generate Requirements'} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Document Preview Column */}
          <section className="flex-1 bg-white flex flex-col">
            <div className="flex px-10 border-b border-slate-100">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-8 py-6 text-sm font-semibold tracking-wide transition ${
                    activeTab === tab 
                      ? 'border-b-2 border-emerald-600 text-slate-950' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex-1 p-16 bg-slate-50/20 overflow-y-auto relative">
              {loading && (
                <div className="absolute inset-0 bg-slate-50/80 flex items-center justify-center z-10 backdrop-blur-sm">
                   <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              {activeTab === 'History' ? (
                <div className="max-w-3xl mx-auto space-y-4">
                  {history.map((doc) => (
                    <div key={doc.id} className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-950 mb-1">{doc.document_type}</h3>
                        <p className="text-xs text-slate-500 mb-2">{new Date(doc.created_at).toLocaleString()}</p>
                        <p className="text-sm text-slate-600 truncate max-w-sm">{doc.content}</p>
                      </div>
                      <button 
                        onClick={() => deleteDocument(doc.id)}
                        className="text-slate-300 hover:text-indigo-600 p-3 hover:bg-indigo-50 rounded-lg transition"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : activeTab === 'Tasks' ? (
                <TaskBoard 
                  tasks={tasks} 
                  projectId={projectId} 
                  onToggleTask={toggleTaskStatus} 
                  onInvokeAgent={invokeAgent}
                  taskLoadingStatus={taskLoadingStatus}
                  agentConnectionStatus={agentConnectionStatus}
                  logs={logs}
                />
              ) : activeTab === 'Agent Portal' ? (
                <AgentPortal agents={agents} />
              ) : activeTab === 'Settings' ? (
                <Settings apiKey={externalAgentApiKey} setApiKey={setExternalAgentApiKey} />
              ) : (
                <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-16 min-h-full">
                  <div className="flex justify-between items-center mb-10">
                    <h1 className="text-4xl font-serif font-bold text-slate-950">{projectName}</h1>
                    <select
                      className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm"
                      onChange={(e) => {
                        const doc = history.find(d => d.id === e.target.value);
                        if (doc) {
                          setResult(doc.content);
                          setCurrentDocument(doc);
                        }
                      }}
                      value={currentDocument?.id || ''}
                    >
                      <option value="">New Version</option>
                      {history.filter(h => h.project_id === projectId).map(h => (
                        <option key={h.id} value={h.id}>Version {h.version}</option>
                      ))}
                    </select>
                  </div>
                  {result ? (
                    <>
                    <div className="flex gap-6 mb-4 text-xs text-slate-500 font-bold uppercase tracking-widest">
                       <span>{wordCount} words</span>
                       <span>{readTime} min read</span>
                       <span>{complexity} Complexity</span>
                    </div>
                    <textarea
                      className="w-full min-h-[500px] text-slate-800 text-lg leading-relaxed font-serif p-4 border border-slate-100 rounded-lg focus:ring-1 focus:ring-emerald-500 outline-none"
                      value={result}
                      onChange={(e) => setResult(e.target.value)}
                    />
                    </>
                  ) : (
                    <div className="text-center py-20">
                      <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Ready to build</p>
                      <p className="text-slate-600 text-lg">Enter your project idea in the sidebar to begin generating requirements.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
