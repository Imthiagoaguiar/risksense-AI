import { useState } from 'react';
import { Shield, Send, Loader2, FileDown, AlertCircle, TrendingUp, X, Info, MessageSquare } from 'lucide-react';
import axios from 'axios';

interface Risk {
  risk: string;
  probability: number;
  impact: number;
  mitigation: string;
  details: string;
  category: string;
}

function App() {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null);
  
  // Estados do Chat
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/analyze', { description });
      setRisks(res.data.risks);
    } catch (err) { alert("Erro na API."); }
    finally { setLoading(false); }
  };

  const sendChatMessage = async () => {
    if (!chatInput) return;
    const newMsgs = [...messages, { role: 'user', content: chatInput }];
    setMessages(newMsgs);
    setChatInput('');
    setChatLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/chat', { messages: newMsgs });
      setMessages([...newMsgs, { role: 'assistant', content: res.data.answer }]);
    } catch { alert("Erro no chat."); }
    finally { setChatLoading(false); }
  };

  return (
    <div className="min-h-screen pb-10">
      {/* Modal de Detalhes */}
      {selectedRisk && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8 border border-slate-200 relative animate-in zoom-in duration-200">
            <button onClick={() => setSelectedRisk(null)} className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full"><X size={20}/></button>
            <span className="text-[10px] font-black bg-indigo-100 text-indigo-600 px-3 py-1 rounded-full uppercase tracking-widest">{selectedRisk.category}</span>
            <h3 className="text-3xl font-black mt-4 mb-6">{selectedRisk.risk}</h3>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <p className="text-slate-600 leading-relaxed whitespace-pre-line font-medium">{selectedRisk.details}</p>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="glass-effect px-8 py-4 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white"><Shield size={20} /></div>
            <h1 className="text-xl font-bold italic text-slate-800">RiskSense <span className="text-indigo-600 font-black">AI</span></h1>
          </div>
          <button onClick={() => window.print()} className="bg-slate-900 text-white px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-slate-800 transition-all">
            <FileDown size={16} /> Export report
            
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto grid grid-cols-12 gap-8 p-8">
        <div className="col-span-12 lg:col-span-8 space-y-8">
          <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm no-print">
            <h2 className="text-2xl font-bold mb-6 tracking-tight">Project Analysis</h2>
            <textarea 
              className="w-full h-40 p-5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all mb-4"
              placeholder="Describe the project scope..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button onClick={handleAnalyze} disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl flex justify-center items-center gap-3 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100">
              {loading ? <Loader2 className="animate-spin" /> : <><Send size={18}/> Process Intelligence</>}
            </button>
          </section>

          <div className="grid gap-4 grid-print">
            {risks.map((r, i) => (
              <div key={i} onClick={() => setSelectedRisk(r)} className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-indigo-400 transition-all cursor-pointer flex justify-between items-center group">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${r.impact >= 4 ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}><AlertCircle size={24}/></div>
                  <div>
                    <h4 className="font-bold text-slate-800 uppercase text-xs tracking-widest mb-1">{r.risk}</h4>
                    <p className="text-slate-500 text-sm italic font-medium">"{r.mitigation}"</p>
                  </div>
                </div>
                <div className="text-right font-black text-slate-400 text-[10px] uppercase">
                  Impact {r.impact}/5 <br/> Probability {r.probability}/5
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="col-span-12 lg:col-span-4 space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm sticky top-32">
            <h3 className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest mb-8"><TrendingUp size={16}/> Heat Map</h3>
            <div className="grid grid-cols-5 gap-1.5 h-64 border-l-2 border-b-2 border-slate-200 relative">
              {[...Array(25)].map((_, i) => {
                const row = 5 - Math.floor(i / 5);
                const col = (i % 5) + 1;
                const hasRisk = risks.some(r => r.probability === col && r.impact === row);
                let color = row + col > 7 ? 'bg-rose-200' : row + col > 4 ? 'bg-amber-100' : 'bg-emerald-100';
                return (
                  <div key={i} className={`rounded-sm flex items-center justify-center transition-all ${color} ${hasRisk ? 'ring-2 ring-slate-900 scale-110 z-10 shadow-lg' : 'opacity-40'}`}>
                    {hasRisk && <div className="h-2 w-2 bg-slate-900 rounded-full animate-pulse" />}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </main>

      {/* Chat Flutuante */}
      <div className="fixed bottom-8 right-8 z-[200] no-print">
        {chatOpen ? (
          <div className="bg-white w-96 h-[500px] rounded-3xl shadow-2xl border border-slate-200 flex flex-col animate-in slide-in-from-bottom-5 overflow-hidden">
            <div className="bg-indigo-600 p-5 text-white flex justify-between items-center">
              <div className="flex items-center gap-3"><MessageSquare size={20}/><span className="font-bold text-sm tracking-tight">Risk Consultant</span></div>
              <button onClick={() => setChatOpen(false)}><X size={20}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-xs font-medium ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border text-slate-700 rounded-tl-none shadow-sm'}`}>
                    {m.content}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t flex gap-2">
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendChatMessage()} className="flex-1 bg-slate-100 rounded-xl px-4 py-2 text-xs outline-none" placeholder="Ask something..."/>
              <button onClick={sendChatMessage} className="bg-indigo-600 text-white p-2 rounded-xl"><Send size={16}/></button>
            </div>
          </div>
        ) : (
          <button onClick={() => setChatOpen(true)} className="bg-slate-900 text-white p-4 rounded-2xl shadow-2xl hover:scale-105 transition-all flex items-center gap-3">
            <MessageSquare size={20}/> <span className="font-bold text-sm">AI Chat</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default App;