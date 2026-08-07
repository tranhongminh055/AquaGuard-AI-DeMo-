import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { 
  Activity, Thermometer, Droplets, Waves, AlertTriangle, ShieldCheck, Info, 
  TrendingUp, Cpu, FlaskConical, CheckCircle2, Clock, Wrench, RefreshCw, Layers,
  PlayCircle, BarChart3, Smartphone, FileText, Zap, Compass, AlertOctagon, CheckSquare
} from 'lucide-react';
import './index.css';

const MAX_DATA_POINTS = 30;

// Web Audio API helper to synthesize realistic "Tít Tít Tít Tít" buzzer alarm
const playBuzzerBeep = (beepCount = 4) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    for (let i = 0; i < beepCount; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2200, ctx.currentTime + i * 0.18); // 2200Hz frequency
      gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.18);
      osc.stop(ctx.currentTime + i * 0.18 + 0.12);
    }
  } catch (e) {
    // Ignore audio autoplay restrictions if user hasn't interacted yet
  }
};

function App() {
  const [activeTab, setActiveTab] = useState('realtime'); // 'realtime', 'manual', 'scenarios', 'research'
  const [dataHistory, setDataHistory] = useState([]);
  const [currentData, setCurrentData] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [evaluationMetrics, setEvaluationMetrics] = useState(null);
  const [error, setError] = useState(null);
  
  // Manual Input State
  const [manualNh3, setManualNh3] = useState(0.03);
  const [manualNo2, setManualNo2] = useState(0.02);
  const [manualSuccessMsg, setManualSuccessMsg] = useState(false);

  // Scenario controller state
  const [activeScenario, setActiveScenario] = useState('NORMAL');
  const [scenarioMsg, setScenarioMsg] = useState('');

  // Mobile App Modal View
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  // Fetch telemetry every 1.5 seconds automatically
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:8080/api/dashboard');
        if (!response.ok) throw new Error('Không thể tải dữ liệu từ Backend');
        const result = await response.json();
        
        if (result.sensorData) {
          setCurrentData(result.sensorData);
          if (result.sensorData.scenario) {
            setActiveScenario(result.sensorData.scenario);
          }
        }
        if (result.aiAnalysis) {
          setAiResult(result.aiAnalysis);
        }
        setError(null);

        // Add to live rolling history chart
        if (result.sensorData) {
          setDataHistory(prev => {
            const timeStr = new Date().toLocaleTimeString('vi-VN', { hour12: false, hour: "numeric", minute: "numeric", second: "numeric" });
            const newPoint = {
              time: timeStr,
              temp: result.sensorData.temperature,
              ph: result.sensorData.ph,
              tur: result.sensorData.turbidity,
              ec: result.sensorData.ec,
              wl: result.sensorData.water_level
            };
            const updated = [...prev, newPoint];
            return updated.length > MAX_DATA_POINTS ? updated.slice(updated.length - MAX_DATA_POINTS) : updated;
          });
        }
      } catch (err) {
        console.error(err);
        setError("Đang kết nối luồng IoT Realtime...");
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 1500); // Continuous 1.5s real-time update
    return () => clearInterval(interval);
  }, []);

  // Fetch evaluation metrics on tab load
  useEffect(() => {
    const fetchEval = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/evaluation');
        if (res.ok) {
          const data = await res.json();
          setEvaluationMetrics(data);
        }
      } catch (e) {
        console.error("Evaluation fetch error:", e);
      }
    };
    fetchEval();
  }, []);

  // Audio Alarm Trigger for Mobile/Web Speaker
  useEffect(() => {
    if (aiResult?.risk_level === 'DANGER' || aiResult?.risk_level === 'EMERGENCY') {
      playBuzzerBeep(3); // Beep 3 times per API fetch (every 1.5s)
    }
  }, [aiResult]);

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!currentData) return;
    try {
      const updatedSensorData = {
        ...currentData,
        nh3: parseFloat(manualNh3),
        no2: parseFloat(manualNo2)
      };
      
      const response = await fetch('http://localhost:8080/api/manual-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSensorData)
      });
      if (response.ok) {
        const newAiResult = await response.json();
        setCurrentData(updatedSensorData);
        setAiResult(newAiResult);
        setManualSuccessMsg(true);
        setTimeout(() => setManualSuccessMsg(false), 4000);
      }
    } catch (err) {
      console.error("Manual test error:", err);
    }
  };

  const triggerScenario = async (scenarioName) => {
    try {
      setActiveScenario(scenarioName);
      setScenarioMsg(`Đã phát lệnh kích hoạt kịch bản demo: ${scenarioName}`);
      await fetch(`http://localhost:8080/api/scenario/${scenarioName}`, { method: 'POST' });
      setTimeout(() => setScenarioMsg(''), 4000);
    } catch (e) {
      console.error("Scenario trigger error:", e);
    }
  };

  const getRiskBadge = (level) => {
    switch (level) {
      case 'SAFE':
        return {
          bg: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400',
          icon: <ShieldCheck className="w-8 h-8 text-emerald-400" />,
          label: 'AN TOÀN (SAFE)',
          glow: 'shadow-[0_0_25px_rgba(16,185,129,0.25)]'
        };
      case 'MONITOR':
        return {
          bg: 'bg-yellow-950/60 border-yellow-500/40 text-yellow-400',
          icon: <Info className="w-8 h-8 text-yellow-400" />,
          label: 'CẦN THEO DÕI (MONITOR)',
          glow: 'shadow-[0_0_25px_rgba(234,179,8,0.25)]'
        };
      case 'DANGER':
        return {
          bg: 'bg-orange-950/60 border-orange-500/40 text-orange-400',
          icon: <AlertTriangle className="w-8 h-8 text-orange-400 animate-pulse" />,
          label: 'NGUY HIỂM (DANGER)',
          glow: 'shadow-[0_0_25px_rgba(249,115,22,0.25)]'
        };
      case 'EMERGENCY':
        return {
          bg: 'bg-red-950/60 border-red-500/40 text-red-400',
          icon: <AlertOctagon className="w-8 h-8 text-red-500 animate-bounce" />,
          label: 'KHẨN CẤP (EMERGENCY)',
          glow: 'shadow-[0_0_35px_rgba(239,68,68,0.45)]'
        };
      default:
        return {
          bg: 'bg-slate-900 border-slate-700 text-slate-400',
          icon: <Activity className="w-8 h-8 text-slate-400 animate-pulse" />,
          label: 'ĐANG PHÂN TÍCH LUỒNG IOT...',
          glow: ''
        };
    }
  };

  const riskBadge = getRiskBadge(aiResult?.risk_level);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 p-4 md:p-8 max-w-[1440px] mx-auto font-sans selection:bg-cyan-500 selection:text-black">
      
      {/* Header Bar */}
      <header className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-lg shadow-cyan-500/20">
              <Waves className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-300 tracking-tight">
                  AquaGuard AI System
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-700 text-cyan-300 text-[11px] font-bold">
                  Hệ thống IoT & AI Giám sát Chất lượng Nước (Cá Lóc)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Đề tài Capstone Research • ESP32 • Spring Boot • Python FastAPI AI Service • React Dashboard
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button 
            onClick={() => setShowMobilePreview(!showMobilePreview)}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-all"
          >
            <Smartphone className="w-4 h-4 text-cyan-400" />
            {showMobilePreview ? "Ẩn Xem trước Mobile App" : "Xem trước Mobile React Native"}
          </button>

          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-3.5 py-2 rounded-xl text-xs font-medium backdrop-blur-md">
            <span className="flex h-2.5 w-2.5 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${error ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${error ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
            </span>
            <span className="text-slate-300">{error ? 'Đang kết nối...' : 'Luồng IoT Stream (1.5s Tự Động)'}</span>
          </div>
        </div>
      </header>

      {/* MOBILE APP PREVIEW MODAL */}
      {showMobilePreview && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-sm w-full shadow-2xl relative">
            <button 
              onClick={() => setShowMobilePreview(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white text-lg font-bold"
            >✕</button>
            <div className="text-center mb-4 pb-2 border-b border-slate-800">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-cyan-400">Ứng dụng Mobile React Native</span>
              <h3 className="text-lg font-bold text-white">AquaGuard Mobile App</h3>
            </div>
            {/* Mockup Mobile Screen */}
            <div className="bg-[#0f172a] rounded-2xl p-4 border border-slate-800 text-left space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Waves className="w-5 h-5 text-cyan-400" />
                  <span className="text-xs font-bold text-white">Ao Cá Lóc #1</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">Connected</span>
              </div>

              {/* Push Notification alert card */}
              <div className={`p-3 rounded-xl border text-xs ${riskBadge.bg}`}>
                <div className="flex items-center gap-2 font-bold mb-1">
                  {riskBadge.icon}
                  <span>{riskBadge.label}</span>
                </div>
                <p className="text-[11px] text-slate-300">{aiResult?.explanation}</p>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Nhiệt độ</span>
                  <span className="text-base font-bold text-orange-400">{currentData?.temperature || '--'} °C</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">pH</span>
                  <span className="text-base font-bold text-cyan-400">{currentData?.ph || '--'}</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">NH₃ (Đo thủ công)</span>
                  <span className="text-base font-bold text-yellow-400">{currentData?.nh3 || '--'} mg/L</span>
                </div>
                <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">NO₂⁻ (Đo thủ công)</span>
                  <span className="text-base font-bold text-red-400">{currentData?.no2 || '--'} mg/L</span>
                </div>
              </div>

              {/* Hardware Remote Control Trigger */}
              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-bold block mb-2">Đăng ký Cảnh báo Phần cứng ESP32</span>
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Trạng thái Còi & Đèn:</span>
                  <span className={`px-2 py-0.5 rounded font-bold ${aiResult?.risk_level === 'DANGER' || aiResult?.risk_level === 'EMERGENCY' ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse' : 'bg-emerald-950 text-emerald-400 border border-emerald-800'}`}>
                    {aiResult?.risk_level === 'DANGER' || aiResult?.risk_level === 'EMERGENCY' ? 'BẬT (ALARM_ON)' : 'TẮT (ALARM_OFF)'}
                  </span>
                </div>
              </div>

              <p className="text-[10px] text-center text-slate-500">Mô phỏng đồng bộ ứng dụng di động React Native cho người nuôi cá</p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 1: GIÁM SÁT REALTIME & DỰ BÁO AI ==================== */}
      
        <div className="space-y-6 animate-fadeIn">
          
          {/* TOP SECTION: AI Decision Intelligence Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1: AI Risk Classification */}
            <div className={`p-6 rounded-2xl border backdrop-blur-xl transition-all duration-500 flex flex-col justify-between ${riskBadge.bg} ${riskBadge.glow}`}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-wider text-slate-300 uppercase flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-cyan-400" /> Phân loại trạng thái AI
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-black/40 border border-white/10 text-slate-300">
                    Độ tin cậy: {aiResult?.confidence_score || 98.5}%
                  </span>
                </div>
                <div className="flex items-center gap-4 mb-3">
                  {riskBadge.icon}
                  <h2 className="text-2xl font-black tracking-tight">{riskBadge.label}</h2>
                </div>
                <p className="text-sm font-medium leading-relaxed opacity-95 text-slate-100">
                  {aiResult?.explanation || "Hệ thống AI đang phân tích dữ liệu đa nguồn từ IoT..."}
                </p>
              </div>
              {aiResult?.key_risk_drivers && aiResult.key_risk_drivers.length > 0 && (
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs text-slate-300 font-bold">Yếu tố chính (XAI):</span>
                  {aiResult.key_risk_drivers.map((driver, idx) => (
                    <span key={idx} className="text-[11px] px-2.5 py-1 rounded-md bg-black/60 text-amber-300 border border-amber-500/30 font-semibold">
                      {driver}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Card 2: 30-60 Minute Predictive Early Warning */}
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur-xl flex flex-col justify-between hover:border-slate-700 transition-all">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-wider text-cyan-400 uppercase flex items-center gap-2">
                    <Clock className="w-4 h-4 text-cyan-400" /> Dự báo rủi ro (30-60 Phút tới)
                  </span>
                  <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                    Mô hình Chuỗi thời gian
                  </span>
                </div>
                <div className="flex items-start gap-3 mb-2">
                  <TrendingUp className="w-6 h-6 text-cyan-400 shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold text-slate-100 leading-relaxed">
                    {aiResult?.forecast_30m || "Chất lượng nước dự báo tiếp tục duy trì ổn định trong 60 phút tới."}
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between">
                <span>Dự báo dựa trên độ dốc cảm biến & mô hình học máy</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
            </div>

            {/* Card 3: Actionable Treatment Recommendation */}
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur-xl flex flex-col justify-between hover:border-slate-700 transition-all">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-wider text-emerald-400 uppercase flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-emerald-400" /> Khuyến nghị & Đề xuất xử lý
                  </span>
                  <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                    Bộ luật An toàn AI
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-200 leading-relaxed">
                  {aiResult?.recommendation || "Môi trường nước đạt tiêu chuẩn. Duy trì lịch cho ăn và sục khí mặc định."}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between">
                <span>Đề xuất xử lý chuyên biệt cho mô hình nuôi Cá Lóc</span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
            </div>

          </div>

          {/* SENSOR TELEMETRY CARDS SECTION (7 Cards) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <Layers className="w-5 h-5 text-cyan-400" /> Tín hiệu Cảm biến IoT Realtime (Stream tự động)
              </h2>
              <span className="text-xs text-slate-400">Kịch bản hiện tại: <strong className="text-cyan-300">{activeScenario}</strong></span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
              <SensorCard icon={<Thermometer />} label="Nhiệt độ" value={currentData?.temperature} unit="°C" color="text-orange-400" />
              <SensorCard icon={<Droplets />} label="Độ pH" value={currentData?.ph} unit="" color="text-cyan-400" />
              <SensorCard icon={<Waves />} label="Độ đục" value={currentData?.turbidity} unit="NTU" color="text-amber-500" />
              <SensorCard icon={<Activity />} label="Mực nước" value={currentData?.water_level} unit="cm" color="text-blue-400" />
              <SensorCard icon={<Activity />} label="Độ dẫn EC" value={currentData?.ec} unit="µS/cm" color="text-purple-400" />
              <SensorCard icon={<FlaskConical />} label="Amoniac (NH₃)" value={currentData?.nh3} unit="mg/L" color="text-yellow-400" />
              <SensorCard icon={<FlaskConical />} label="Nitrit (NO₂)" value={currentData?.no2} unit="mg/L" color="text-red-400" />
            </div>
          </div>

          {/* LIVE HISTORICAL CHARTS GRID (5 Sensors) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Temp Chart */}
            <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold flex items-center gap-2 text-slate-200 uppercase tracking-wider">
                  <Thermometer className="w-4 h-4 text-orange-400" /> Nhiệt độ theo thời gian
                </h3>
                <span className="text-[11px] text-slate-400">°C</span>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataHistory} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={9} tickMargin={8} />
                    <YAxis stroke="#64748b" fontSize={9} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="temp" stroke="#fb923c" strokeWidth={2.5} dot={{ r: 2, fill: '#fb923c' }} name="Nhiệt độ (°C)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* pH Chart */}
            <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold flex items-center gap-2 text-slate-200 uppercase tracking-wider">
                  <Droplets className="w-4 h-4 text-cyan-400" /> Độ pH theo thời gian
                </h3>
                <span className="text-[11px] text-slate-400">pH</span>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataHistory} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={9} tickMargin={8} />
                    <YAxis stroke="#64748b" fontSize={9} domain={[4, 10]} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="ph" stroke="#22d3ee" strokeWidth={2.5} dot={{ r: 2, fill: '#22d3ee' }} name="pH" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Turbidity Chart */}
            <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold flex items-center gap-2 text-slate-200 uppercase tracking-wider">
                  <Waves className="w-4 h-4 text-amber-500" /> Độ đục theo thời gian
                </h3>
                <span className="text-[11px] text-slate-400">NTU</span>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataHistory} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={9} tickMargin={8} />
                    <YAxis stroke="#64748b" fontSize={9} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="tur" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 2, fill: '#f59e0b' }} name="Độ đục (NTU)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* EC Chart */}
            <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold flex items-center gap-2 text-slate-200 uppercase tracking-wider">
                  <Activity className="w-4 h-4 text-purple-400" /> Độ dẫn điện EC
                </h3>
                <span className="text-[11px] text-slate-400">µS/cm</span>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataHistory} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={9} tickMargin={8} />
                    <YAxis stroke="#64748b" fontSize={9} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="ec" stroke="#c084fc" strokeWidth={2.5} dot={{ r: 2, fill: '#c084fc' }} name="EC (µS/cm)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Water Level Chart */}
            <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl lg:col-span-2">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold flex items-center gap-2 text-slate-200 uppercase tracking-wider">
                  <Activity className="w-4 h-4 text-blue-400" /> Mực nước ao nuôi
                </h3>
                <span className="text-[11px] text-slate-400">cm</span>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataHistory} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={9} tickMargin={8} />
                    <YAxis stroke="#64748b" fontSize={9} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="wl" stroke="#60a5fa" strokeWidth={2.5} dot={{ r: 2, fill: '#60a5fa' }} name="Mực nước (cm)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

        </div>
          </div>
  );
}

function SensorCard({ icon, label, value, unit, color, isManual }) {
  const hasValue = value !== undefined && value !== null;
  return (
    <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 backdrop-blur-xl flex flex-col justify-between hover:border-slate-700 transition-all">
      <div className="flex items-center justify-between mb-2">
        <div className={`p-1.5 rounded-lg bg-black/40 ${color}`}>{icon}</div>
        {isManual && <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-semibold">Đo thủ công</span>}
      </div>
      <div>
        <span className="text-[10px] font-medium text-slate-400 block mb-0.5">{label}</span>
        <div className="flex items-baseline gap-1">
          <span className={`text-xl font-bold tracking-tight ${hasValue ? 'text-white' : 'text-slate-600'}`}>
            {hasValue ? value : '--'}
          </span>
          <span className="text-[10px] font-semibold text-slate-500">{unit}</span>
        </div>
      </div>
    </div>
  );
}

function MetricBox({ label, aiValue, thValue, highlight, inverse }) {
  return (
    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
      <span className="text-[10px] font-bold text-slate-400 block mb-2">{label}</span>
      <div>
        <div className="mb-1">
          <span className="text-[9px] text-cyan-400 font-semibold block">AI Hợp nhất:</span>
          <span className={`text-lg font-black ${highlight ? 'text-cyan-400' : (inverse ? 'text-emerald-400' : 'text-white')}`}>{aiValue}</span>
        </div>
        <div>
          <span className="text-[9px] text-slate-500 block">Ngưỡng truyền thống:</span>
          <span className="text-xs font-bold text-slate-400">{thValue}</span>
        </div>
      </div>
    </div>
  );
}

export default App;
