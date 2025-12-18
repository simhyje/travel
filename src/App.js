import React, { useState, useEffect, useRef } from 'react';
import { 
  Map, 
  Train, 
  Bus,
  Search, 
  Menu, 
  User, 
  Star, 
  MapPin, 
  ArrowRight, 
  Clock, 
  ChevronLeft,
  Calendar,
  CreditCard,
  Ticket,
  Navigation,
  Sun,
  ThumbsUp,
  Sparkles,
  Bot,
  X,
  Send
} from 'lucide-react';

// --- 주의: 여기에 본인의 Gemini API 키를 넣어야 AI가 동작합니다 ---
const apiKey = ""; 

const callGeminiAPI = async (prompt) => {
  if (!apiKey) return "API 키가 설정되지 않았습니다.";
  
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ parts: [{ text: prompt }] }]
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "AI 응답 오류";
  } catch (error) {
    console.error(error);
    return "통신 오류가 발생했습니다.";
  }
};

// --- Mock Data ---
const MOCK_DATA = {
  trains: [
    { id: 101, trainType: 'KTX', number: '023', dep: '서울', arr: '부산', depTime: '09:00', arrTime: '11:30', price: 59800, seats: 12 },
    { id: 102, trainType: 'SRT', number: '305', dep: '수서', arr: '부산', depTime: '09:15', arrTime: '11:40', price: 52000, seats: 0 }, 
  ],
  buses: [
    { id: 201, company: '금호고속', grade: '우등', dep: '서울경부', arr: '부산', depTime: '09:20', arrTime: '13:20', price: 36000, seats: 8 },
  ]
};

// --- Components ---
const LoadingSpinner = () => (
  <div className="flex justify-center items-center py-10">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
  </div>
);

const Header = ({ title, showBack, onBack }) => (
  <div className="bg-white px-4 py-3 shadow-sm flex items-center sticky top-0 z-50">
    {showBack && (
      <button onClick={onBack} className="mr-3 p-1 hover:bg-gray-100 rounded-full">
        <ChevronLeft size={24} className="text-gray-700" />
      </button>
    )}
    <h1 className="text-lg font-bold text-gray-800 flex-1">{title}</h1>
    <button className="p-1 hover:bg-gray-100 rounded-full">
      <Menu size={24} className="text-gray-700" />
    </button>
  </div>
);

const TabBar = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'home', label: '홈', icon: Search },
    { id: 'subway', label: '지하철', icon: Train }, 
    { id: 'map', label: '지도', icon: Map },
    { id: 'train', label: '기차', icon: Train },
    { id: 'bus', label: '버스', icon: Bus },
  ];

  return (
    <div className="bg-white border-t border-gray-200 fixed bottom-0 w-full pb-safe flex justify-around items-center h-16 z-50">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex flex-col items-center justify-center w-full h-full ${
            activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'
          }`}
        >
          <tab.icon size={24} />
          <span className="text-xs mt-1">{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

// --- Feature Views ---
const AIRecommendationCard = ({ destination }) => {
  const [recommendation, setRecommendation] = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const fetchRecommendation = async () => {
    setLoading(true);
    setExpanded(true);
    const prompt = `${destination} 여행을 위한 현지인 추천 당일치기 코스를 3단계(오전, 점심, 오후)로 짧고 굵게 추천해줘. 이모지를 많이 사용해서 재미있게 작성해줘.`;
    const result = await callGeminiAPI(prompt);
    setRecommendation(result);
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-4 text-white shadow-lg mb-4 mx-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold flex items-center text-lg">
          <Sparkles className="mr-2 text-yellow-300" size={20} />
          AI 여행 코스 추천
        </h3>
        {!expanded && (
          <button onClick={fetchRecommendation} className="bg-white text-indigo-600 px-3 py-1 rounded-full text-xs font-bold hover:bg-indigo-50 transition">
            추천받기
          </button>
        )}
      </div>
      {expanded && (
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 mt-2">
          {loading ? (
            <div className="flex justify-center"><div className="w-2 h-2 bg-white rounded-full animate-bounce"></div></div>
          ) : (
            <div className="text-sm leading-relaxed whitespace-pre-wrap">{recommendation}</div>
          )}
        </div>
      )}
    </div>
  );
};

const UnifiedSearchView = ({ query, onBack }) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="bg-gray-100 min-h-screen pb-24">
      <div className="bg-white p-4 pb-6 rounded-b-3xl shadow-sm mb-4">
        <div className="flex justify-between items-start mb-3">
          <h2 className="text-xl font-bold flex items-center"><MapPin className="text-blue-600 mr-2" size={20} />{query} 도착</h2>
          <div className="bg-blue-50 px-3 py-1 rounded-full flex items-center text-blue-600 text-xs font-bold"><Sun size={14} className="mr-1" /> 맑음 24°C</div>
        </div>
        <div className="h-40 bg-gray-100 rounded-xl border border-gray-200 flex items-center justify-center text-gray-400">지도 미리보기</div>
      </div>

      <AIRecommendationCard destination={query} />

      <div className="mx-4 mb-4">
        <h3 className="font-bold text-gray-800 mb-3 flex items-center"><Clock className="text-blue-600 mr-2" size={18} />교통수단 추천</h3>
        <div className="bg-white p-4 rounded-xl shadow-sm border-2 border-blue-100 relative mb-3">
           <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] px-2 py-1 rounded-bl-lg font-bold flex items-center"><ThumbsUp size={10} className="mr-1" /> 추천</div>
           <div className="flex justify-between items-center">
             <div className="flex items-center">
               <div className="bg-blue-100 p-1.5 rounded-full mr-2"><Train size={16} className="text-blue-600"/></div>
               <div><span className="font-bold text-gray-800 text-sm">KTX 023</span></div>
             </div>
             <div className="text-right"><span className="block font-bold text-gray-800">59,800원</span></div>
           </div>
        </div>
      </div>
    </div>
  );
};

const AIChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: 'ai', text: '여행 궁금한 점을 물어보세요! 🚆' }]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    const reply = await callGeminiAPI(`여행 가이드로서 답해줘: ${userMsg}`);
    setMessages(prev => [...prev, { role: 'ai', text: reply }]);
  };

  if (!isOpen) return (
    <button onClick={() => setIsOpen(true)} className="fixed bottom-20 right-4 bg-blue-600 text-white p-3 rounded-full shadow-xl z-50 hover:scale-105 transition">
      <Bot size={28} />
    </button>
  );

  return (
    <div className="fixed bottom-20 right-4 w-80 h-96 bg-white rounded-2xl shadow-2xl z-50 flex flex-col border border-gray-200">
      <div className="bg-blue-600 p-3 flex justify-between items-center text-white rounded-t-2xl">
        <span className="font-bold flex items-center"><Bot size={20} className="mr-2"/>AI 비서</span>
        <button onClick={() => setIsOpen(false)}><X size={18}/></button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-2 rounded-xl text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white border'}`}>{msg.text}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSend} className="p-2 border-t flex"><input className="flex-1 bg-gray-100 rounded-full px-3 text-sm outline-none" value={input} onChange={e=>setInput(e.target.value)} placeholder="질문하기..." /><button type="submit" className="ml-2 text-blue-600"><Send size={20}/></button></form>
    </div>
  );
};

const HomeView = ({ onSearch }) => {
  const [input, setInput] = useState('');
  return (
    <div className="p-4 space-y-6 pb-20 bg-gray-50 min-h-screen">
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold mb-2">어디로 떠나시나요?</h2>
        <form onSubmit={(e)=>{e.preventDefault(); onSearch(input)}} className="bg-white/20 backdrop-blur-md rounded-lg p-3 flex items-center">
          <Search className="text-white mr-2" size={20} />
          <input value={input} onChange={(e)=>setInput(e.target.value)} placeholder="도착지 검색 (예: 부산)" className="bg-transparent text-white placeholder-white/70 outline-none w-full"/>
        </form>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {['코레일 예매', '고속버스', '지하철 노선', '지도 검색'].map((label, i) => (
          <div key={i} className="bg-white p-5 rounded-xl shadow-sm flex flex-col items-center justify-center border h-32">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${i===0?'bg-blue-100 text-blue-600':i===1?'bg-orange-100 text-orange-600':i===2?'bg-yellow-100 text-yellow-600':'bg-green-100 text-green-600'}`}>
              {i===0?<Train/>:i===1?<Bus/>:i===2?<Train/>:<Map/>}
            </div>
            <span className="font-semibold text-gray-800">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('부산');
  const [isSearching, setIsSearching] = useState(true);

  return (
    <div className="bg-gray-100 min-h-screen font-sans max-w-md mx-auto shadow-2xl overflow-hidden relative">
      <div className="bg-white h-6 w-full"></div>
      {isSearching && <Header title="통합 검색 결과" showBack={true} onBack={() => setIsSearching(false)} />}
      <main className="h-full">
        {isSearching ? <UnifiedSearchView query={searchQuery} onBack={() => setIsSearching(false)} /> : <HomeView onSearch={(q)=>{setSearchQuery(q); setIsSearching(true)}} />}
      </main>
      {!isSearching && <TabBar activeTab={activeTab} onTabChange={setActiveTab} />}
      <AIChatBot />
    </div>
  );
}