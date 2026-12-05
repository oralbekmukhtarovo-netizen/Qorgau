"use client";

import { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  Scale,
  Send,
  FileText,
  Copy,
  Check,
  PlusCircle,
  Radio,
  Cpu,
  Download,
} from "lucide-react";

type TabMode = "scam" | "map" | "legal";

interface MapIncident {
  id: number;
  district: string;
  x: number;
  y: number;
  category: string;
  severity: "ЖОҒАРЫ" | "ОРТАША" | "ТӨМЕН";
  summary: string;
  agency: string;
}

const INITIAL_INCIDENTS: MapIncident[] = [
  {
    id: 1,
    district: "Сол жағалау (Жаңа қала)",
    x: 34,
    y: 68,
    category: "Жарықтандыру",
    severity: "ОРТАША",
    summary:
      "Мектеп маңындағы жаяу жүргіншілер жолында түнгі шамдар сөніп тұр.",
    agency: "109 / Қалалық ТКШ бөлімі",
  },
  {
    id: 2,
    district: "Орталық алаң / Жібек жолы",
    x: 54,
    y: 42,
    category: "Жол қауіпсіздігі",
    severity: "ЖОҒАРЫ",
    summary:
      "Кешкі уақытта жылдамдық асыру және реттелмейтін өткел қаупі.",
    agency: "Қызылорда ҚПБ (Патрульдік полиция)",
  },
  {
    id: 3,
    district: "Шанхай / Титов мөлтек ауданы",
    x: 72,
    y: 35,
    category: "Қоғамдық тәртіп",
    severity: "ЖОҒАРЫ",
    summary:
      "Түнгі уақытта тыныштық бұзу және бейнебақылау камерасының жетіспеуі.",
    agency: "Учаскелік полиция пункті №4",
  },
  {
    id: 4,
    district: "Арай / Сырдария жағалауы",
    x: 45,
    y: 56,
    category: "Бейнебақылау тапшылығы",
    severity: "ТӨМЕН",
    summary:
      "Сергек камераларын жағалау бойына қосымша орнату ұсынысы.",
    agency: "Ситуациялық орталық",
  },
];

const KYZYLORDA_DISTRICTS: Record<string, { x: number; y: number }> = {
  "Орталық (Жібек жолы / Абай даңғылы)": { x: 52, y: 44 },
  "Сол жағалау (Жаңа Қызылорда)": { x: 32, y: 66 },
  "Шанхай / Титов ауданы": { x: 74, y: 34 },
  "Арай / Мерей мөлтек аудандары": { x: 44, y: 55 },
  "Тасбөгет кенті": { x: 65, y: 68 },
  "Белкөл кенті": { x: 82, y: 50 },
};

export default function QalqanKyzylorda() {
  const [activeTab, setActiveTab] = useState<TabMode>("scam");
  const [inputText, setInputText] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState(
    "Орталық (Жібек жолы / Абай даңғылы)"
  );
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showRoleInfo, setShowRoleInfo] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [scamResult, setScamResult] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [legalResult, setLegalResult] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [mapAiResult, setMapAiResult] = useState<any>(null);

  const [incidents, setIncidents] = useState<MapIncident[]>(INITIAL_INCIDENTS);
  const [selectedIncident, setSelectedIncident] = useState<MapIncident>(
    INITIAL_INCIDENTS[1]
  );

  const switchTab = (tab: TabMode) => {
    setActiveTab(tab);
    setInputText("");
    setCopied(false);
  };

  const handleCopy = (docText: string) => {
    navigator.clipboard.writeText(docText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = (docText: string, filename: string) => {
    const blob = new Blob([docText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async () => {
    if (!inputText.trim()) return;
    setLoading(true);

    try {
      const res = await fetch("/api/qalqan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: activeTab,
          text: inputText,
          location: selectedDistrict,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Қате орын алды");
        return;
      }

      if (activeTab === "scam") {
        setScamResult(data);
      } else if (activeTab === "legal") {
        setLegalResult(data);
      } else if (activeTab === "map") {
        setMapAiResult(data);
        const coords = KYZYLORDA_DISTRICTS[selectedDistrict] || { x: 50, y: 50 };
        const newPin: MapIncident = {
          id: Date.now(),
          district: selectedDistrict,
          x: coords.x + (Math.random() * 6 - 3),
          y: coords.y + (Math.random() * 6 - 3),
          category: data.category,
          severity:
            data.severity === "ЖОҒАРЫ" || data.severity === "ТӨМЕН"
              ? data.severity
              : "ОРТАША",
          summary: data.aiSummary,
          agency: data.responsibleAgency,
        };
        setIncidents((prev) => [newPin, ...prev]);
        setSelectedIncident(newPin);
      }
    } catch {
      alert("Желілік қате!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <header className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold tracking-wide">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            INNOFEST QYZYLORDA 2026 • SMART CITY: ЗАҢ МЕН ТӘРТІП
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            QALQAN <span className="text-blue-500">KYZYLORDA</span>
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto">
            Кибер-алаяқтықтан қорғау, Қызылорданың қауіпті учаскелерін ЖИ арқылы
            мониторингтеу және құқықтық өтініштерді автоматтандыру платформасы
          </p>
        </header>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => switchTab("scam")}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === "scam"
                ? "bg-blue-600 text-white shadow-lg"
                : "text-slate-400 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            1. Анти-Алаяқ AI
          </button>
          <button
            onClick={() => switchTab("map")}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === "map"
                ? "bg-blue-600 text-white shadow-lg"
                : "text-slate-400 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <MapPin className="w-4 h-4" />
            2. Қауіпсіздік Картасы
          </button>
          <button
            onClick={() => switchTab("legal")}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === "legal"
                ? "bg-blue-600 text-white shadow-lg"
                : "text-slate-400 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <Scale className="w-4 h-4" />
            3. Заңгер-Көмекші AI
          </button>
        </div>

        {/* ==================== TAB 1: ANTI-SCAM ==================== */}
        {activeTab === "scam" && (
          <div className="space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-slate-400 self-center">
                  Жылдам тексеру мысалдары:
                </span>
                <button
                  onClick={() =>
                    setInputText(
                      "Сәлеметсіз бе! eGov порталынан сіздің атыңызға несиеге өтінім түсті. Бас тарту үшін 1414 нөмірінен келген 6 таңбалы кодты айтыңыз."
                    )
                  }
                  className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition"
                >
                  1414 SMS код
                </button>
                <button
                  onClick={() =>
                    setInputText(
                      "Сәлем! Қызымның би байқауына дауыс беріп жіберші, өтініш: http://kz-voting-2026.xyz/vote"
                    )
                  }
                  className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition"
                >
                  WhatsApp сілтеме
                </button>
                <button
                  onClick={() =>
                    setInputText(
                      "Kazpost: Сәлемдеме мекенжайы қате көрсетілген. Деректерді жаңартыңыз: https://kazpost-delivery-kz.top"
                    )
                  }
                  className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition"
                >
                  Қазпошта фишинг
                </button>
              </div>

              <textarea
                rows={4}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Күдікті SMS, WhatsApp хабарлама, сілтеме немесе телефонмен айтылған сөздерді жазыңыз..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm focus:outline-none focus:border-blue-500"
              />

              <button
                onClick={handleSubmit}
                disabled={loading || !inputText.trim()}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {loading ? (
                  "ЖИ талдауда..."
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Қауіпсіздікке тексеру
                  </>
                )}
              </button>
            </div>

            {scamResult && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    {scamResult.riskScore >= 60 ? (
                      <ShieldAlert className="w-9 h-9 text-red-500" />
                    ) : scamResult.riskScore >= 30 ? (
                      <AlertTriangle className="w-9 h-9 text-amber-500" />
                    ) : (
                      <ShieldCheck className="w-9 h-9 text-emerald-500" />
                    )}
                    <div>
                      <h2 className="text-lg font-bold">{scamResult.verdict}</h2>
                      <p className="text-xs text-slate-400">
                        Санаты: {scamResult.scamType}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-2xl font-black ${
                        scamResult.riskScore >= 60
                          ? "text-red-500"
                          : scamResult.riskScore >= 30
                          ? "text-amber-500"
                          : "text-emerald-500"
                      }`}
                    >
                      {scamResult.riskScore}%
                    </span>
                    <p className="text-xs text-slate-400">Қауіп деңгейі</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h3 className="font-semibold text-red-400">
                      Күдікті белгілер:
                    </h3>
                    <ul className="list-disc list-inside text-slate-300 space-y-1 text-xs">
                      {scamResult.redFlags?.map((item: string, i: number) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h3 className="font-semibold text-blue-400">
                      Қорғану алгоритмі:
                    </h3>
                    <ol className="list-decimal list-inside text-slate-300 space-y-1 text-xs">
                      {scamResult.advice?.map((item: string, i: number) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ol>
                  </div>
                </div>

                {scamResult.officialDocument && (
                  <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                        <FileText className="w-4 h-4" /> Киберпол / 102-ге
                        дайын хабарлама үлгісі
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleDownloadTxt(
                              scamResult.officialDocument,
                              "cyberpol-aryz.txt"
                            )
                          }
                          className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" /> Жүктеу
                        </button>
                        <button
                          onClick={() =>
                            handleCopy(scamResult.officialDocument)
                          }
                          className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded flex items-center gap-1"
                        >
                          {copied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copied ? "Көшірілді" : "Көшіру"}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-line">
                      {scamResult.officialDocument}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 2: KYZYLORDA SAFETY MAP ==================== */}
        {activeTab === "map" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-5 gap-4">
              {/* Interactive Stylised Kyzylorda Map */}
              <div className="md:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white">
                    Қызылорда қаласы — Қауіпті учаскелер картасы
                  </h2>
                  <span className="text-xs text-slate-400">
                    Барлығы: {incidents.length} нүкте
                  </span>
                </div>

                <div className="relative w-full h-72 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                  {/* Grid & Syr Darya River visual representation */}
                  <svg
                    className="w-full h-full opacity-40"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M 0,48 Q 30,52 50,60 T 100,72"
                      fill="none"
                      stroke="#0ea5e9"
                      strokeWidth="3.5"
                    />
                    <text x="12" y="45" fill="#38bdf8" fontSize="3.5">
                      Сырдария өзені
                    </text>
                    <line
                      x1="50"
                      y1="0"
                      x2="50"
                      y2="100"
                      stroke="#1e293b"
                      strokeWidth="0.5"
                    />
                    <line
                      x1="0"
                      y1="50"
                      x2="100"
                      y2="50"
                      stroke="#1e293b"
                      strokeWidth="0.5"
                    />
                  </svg>

                  {/* Map Pins */}
                  {incidents.map((inc) => (
                    <button
                      key={inc.id}
                      onClick={() => setSelectedIncident(inc)}
                      style={{ left: `${inc.x}%`, top: `${inc.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-transform hover:scale-125"
                      title={inc.district}
                    >
                      <span
                        className={`flex h-4 w-4 rounded-full items-center justify-center ring-4 ${
                          inc.severity === "ЖОҒАРЫ"
                            ? "bg-red-500 ring-red-500/30"
                            : inc.severity === "ОРТАША"
                            ? "bg-amber-500 ring-amber-500/30"
                            : "bg-emerald-500 ring-emerald-500/30"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {/* Selected Pin Details */}
                {selectedIncident && (
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs space-y-1.5">
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <span className="font-bold text-blue-400">
                        {selectedIncident.district}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          selectedIncident.severity === "ЖОҒАРЫ"
                            ? "bg-red-500/20 text-red-400"
                            : selectedIncident.severity === "ОРТАША"
                            ? "bg-amber-500/20 text-amber-400"
                            : "bg-emerald-500/20 text-emerald-400"
                        }`}
                      >
                        {selectedIncident.category} •{" "}
                        {selectedIncident.severity}
                      </span>
                    </div>
                    <p className="text-slate-300">{selectedIncident.summary}</p>
                    <p className="text-slate-500">
                      Жауапты орган: {selectedIncident.agency}
                    </p>
                  </div>
                )}
              </div>

              {/* AI Incident Reporter */}
              <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="text-sm font-bold flex items-center gap-1.5">
                    <PlusCircle className="w-4 h-4 text-blue-400" />
                    Жаңа қауіпті учаске тіркеу (AI)
                  </h3>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">
                      Ауданды таңдаңыз:
                    </label>
                    <select
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                    >
                      {Object.keys(KYZYLORDA_DISTRICTS).map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">
                      Мәселе сипаттамасы:
                    </label>
                    <textarea
                      rows={4}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Мысалы: Тасбөгеттегі №11 мектептің алдындағы бағдаршам істемей тұр, балаларға қауіпті..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={loading || !inputText.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white text-xs font-semibold py-2.5 rounded-xl transition cursor-pointer"
                >
                  {loading
                    ? "ЖИ талдап, картаға қосуда..."
                    : "ЖИ-мен талдап картаға қосу"}
                </button>
              </div>
            </div>

            {mapAiResult && (
              <div className="bg-slate-900 border border-blue-500/30 rounded-2xl p-4 text-xs space-y-2">
                <div className="flex items-center gap-2 text-blue-400 font-bold">
                  <AlertTriangle className="w-4 h-4" />
                  ЖИ Диспетчер шешімі: Картаға жаңа нүкте сәтті енгізілді!
                </div>
                <p className="text-slate-300">
                  <strong>Санаты:</strong> {mapAiResult.category} |{" "}
                  <strong>Қауіп:</strong> {mapAiResult.severity} |{" "}
                  <strong>Жолданды:</strong> {mapAiResult.responsibleAgency}
                </p>
                <p className="text-slate-400">
                  <strong>Жедел шара:</strong> {mapAiResult.actionPlan}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 3: LEGAL ASSISTANT ==================== */}
        {activeTab === "legal" && (
          <div className="space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-slate-400 self-center">
                  Мысал жағдайлар:
                </span>
                <button
                  onClick={() =>
                    setInputText(
                      "Интернет дүкеннен телефонға тапсырыс бердім, ақшасын аудардым, бірақ тауарды 2 аптадан бері жібермей отыр және ақшамды қайтармайды."
                    )
                  }
                  className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition"
                >
                  Онлайн сауда алдауы
                </button>
                <button
                  onClick={() =>
                    setInputText(
                      "Көрші пәтер түнгі сағат 02:00-де қатты музыка қосып, демалуға мүмкіндік бермейді. Ескертуге құлақ аспайды."
                    )
                  }
                  className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition"
                >
                  Түнгі тыныштықты бұзу
                </button>
              </div>

              <textarea
                rows={4}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Құқықтық мәселеңізді қарапайым сөзбен сипаттап жазыңыз..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm focus:outline-none focus:border-blue-500"
              />

              <button
                onClick={handleSubmit}
                disabled={loading || !inputText.trim()}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {loading ? (
                  "Заңнамалық талдау жасалуда..."
                ) : (
                  <>
                    <Scale className="w-4 h-4" /> Құқықтық кеңес және Өтініш алу
                  </>
                )}
              </button>
            </div>

            {legalResult && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
                <div>
                  <span className="text-xs font-semibold text-blue-400 uppercase">
                    {legalResult.legalArea}
                  </span>
                  <p className="text-sm text-slate-200 mt-1">
                    {legalResult.rightsExplanation}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h3 className="font-semibold text-emerald-400">
                      ҚР Заңнамасы бойынша негіздеме:
                    </h3>
                    <ul className="list-disc list-inside text-slate-300 space-y-1">
                      {legalResult.relevantLaws?.map(
                        (law: string, i: number) => (
                          <li key={i}>{law}</li>
                        )
                      )}
                    </ul>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h3 className="font-semibold text-blue-400">
                      Іс-әрекет қадамдары:
                    </h3>
                    <ol className="list-decimal list-inside text-slate-300 space-y-1">
                      {legalResult.steps?.map((step: string, i: number) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                </div>

                {legalResult.officialDocument && (
                  <div className="bg-slate-950 border border-blue-500/30 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs font-semibold text-blue-400 flex items-center gap-1.5">
                        <FileText className="w-4 h-4" /> eOtinish / Мемлекеттік
                        органға дайын өтініш үлгісі
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleDownloadTxt(
                              legalResult.officialDocument,
                              "eOtinish-otinish.txt"
                            )
                          }
                          className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" /> Жүктеу
                        </button>
                        <button
                          onClick={() =>
                            handleCopy(legalResult.officialDocument)
                          }
                          className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded flex items-center gap-1"
                        >
                          {copied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copied ? "Көшірілді" : "Көшіру"}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                      {legalResult.officialDocument}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Footer: Jury Transparency (AI vs Team Role) */}
        <footer className="pt-4 border-t border-slate-900 text-center space-y-2">
          <button
            onClick={() => setShowRoleInfo(!showRoleInfo)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition cursor-pointer"
          >
            <Cpu className="w-3.5 h-3.5" />
            {showRoleInfo
              ? "Архитектура анықтамасын жабу"
              : "Қазылар алқасына: ЖИ рөлі мен команда үлесі"}
          </button>

          {showRoleInfo && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-left text-xs text-slate-400 space-y-1.5 max-w-2xl mx-auto">
              <p>
                <strong className="text-slate-200">Дайын құралдар:</strong>{" "}
                Next.js 14, Tailwind CSS, Lucide Icons, Google Gemini API.
              </p>
              <p>
                <strong className="text-blue-400">ЖИ атқаратын міндет:</strong>{" "}
                Қазақ тіліндегі әлеуметтік инженерия белгілерін талдау, тұрғын
                шағымын санаттау және ҚР заңнамасы негізінде құжат мәтінін
                құрастыру.
              </p>
              <p>
                <strong className="text-emerald-400">
                  Команданың өз жұмысы:
                </strong>{" "}
                Жүйе архитектурасы, Қызылорда аудандарына бейімделген
                интерактивті карта модулі, жергілікті фишинг сценарийлеріне
                арналған құрылымдалған промпттар және толық веб-интерфейс.
              </p>
            </div>
          )}
        </footer>
      </div>
    </main>
  );
}
