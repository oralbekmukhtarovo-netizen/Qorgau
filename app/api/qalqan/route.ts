import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "осы_жерге_API_кілтіңізді_қойыңыз") {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY орнатылмаған! .env.local файлына өз Gemini API кілтіңізді жазыңыз.",
        },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const { mode, text, location } = await req.json();

    if (!text || text.trim().length < 5) {
      return NextResponse.json(
        { error: "Талдау үшін кемінде 5 таңбадан тұратын мәтін енгізіңіз." },
        { status: 400 }
      );
    }

    // 1-РЕЖИМ: АНТИ-АЛАЯҚ AI
    if (mode === "scam") {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Сен Қазақстан Республикасының киберқауіпсіздік және интернет-алаяқтыққа қарсы күрес сарапшысысың.
Қазақстанда жиі кездесетін алаяқтық түрлерін (1414 SMS код сұрау, жалған Kaspi/Halyk банк қызметкерлері, WhatsApp аккаунт бұзу "дауыс беріп жіберші", Қазпошта/eGov жалған сілтемелері, туысқан атынан ақша сұрау, жалған инвестиция) ескере отырып, мына хабарламаны қазақ тілінде талда:
"""${text}"""`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskScore: {
                type: Type.INTEGER,
                description: "Қауіп деңгейі 0-ден 100-ге дейін",
              },
              verdict: {
                type: Type.STRING,
                description:
                  "Қысқаша үкім: ҚАУІПТІ (АЛАЯҚТЫҚ), КҮДІКТІ немесе ҚАУІПСІЗ",
              },
              scamType: {
                type: Type.STRING,
                description: "Алаяқтық түрі немесе санаты",
              },
              redFlags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Анықталған күдікті белгілер мен айла-тәсілдер",
              },
              advice: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Азаматқа арналған нақты 3 қорғану қадамы",
              },
              officialDocument: {
                type: Type.STRING,
                description:
                  "Егер қауіп 50%-дан жоғары болса, ҚР ІІМ Киберпол / 102-ге жолдауға дайын ресми арыз үлгісі. Қауіпсіз болса бос жол қалдыр.",
              },
            },
            required: [
              "riskScore",
              "verdict",
              "scamType",
              "redFlags",
              "advice",
              "officialDocument",
            ],
          },
        },
      });
      return NextResponse.json(JSON.parse(response.text || "{}"));
    }

    // 2-РЕЖИМ: ҚЫЗЫЛОРДА ҚАУІПСІЗДІК КАРТАСЫ (AI ОҚИҒА САНАТТАУШЫ)
    if (mode === "map") {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Сен Қызылорда қаласының "Ақылды қала — Заң мен тәртіп" ситуативтік орталығының ЖИ диспетчерісің. Тұрғынның хабарламасын талдап, санатта.
Аудан/мекенжай: ${location || "Қызылорда орталығы"}
Хабарлама: """${text}"""`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                description:
                  "Санат: Жарықтандыру, Жол қауіпсіздігі, Қоғамдық тәртіп, Бейнебақылау тапшылығы немесе Басқа",
              },
              severity: {
                type: Type.STRING,
                description: "Қауіп деңгейі: ЖОҒАРЫ, ОРТАША немесе ТӨМЕН",
              },
              responsibleAgency: {
                type: Type.STRING,
                description:
                  "Жауапты орган (мысалы: Қызылорда ҚПБ, 109 Бірыңғай байланыс орталығы, Қалалық ТКШ бөлімі)",
              },
              aiSummary: {
                type: Type.STRING,
                description:
                  "Диспетчер мен полицияға арналған 1-2 сөйлемдік қысқаша түйіндеме",
              },
              actionPlan: {
                type: Type.STRING,
                description: "Жедел әрекет ету ұсынысы",
              },
            },
            required: [
              "category",
              "severity",
              "responsibleAgency",
              "aiSummary",
              "actionPlan",
            ],
          },
        },
      });
      return NextResponse.json(JSON.parse(response.text || "{}"));
    }

    // 3-РЕЖИМ: ЗАҢГЕР-КӨМЕКШІ AI + ӨТІНІШ ГЕНЕРАТОРЫ
    if (mode === "legal") {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Сен Қазақстан Республикасының заңгер-кеңесшісісің. Азаматтың құқықтық мәселесін ҚР Конституциясы, ӘҚБтК, ҚК, Тұтынушылардың құқықтарын қорғау заңы және Азаматтық кодексіне сүйеніп қазақ тілінде түсіндір және eOtinish арқылы жіберуге дайын ресми өтініш үлгісін жазып бер.
Мәселе: """${text}"""`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              legalArea: { type: Type.STRING, description: "Құқық саласы" },
              relevantLaws: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "ҚР заңнамасының нақты баптары мен нормалары",
              },
              rightsExplanation: {
                type: Type.STRING,
                description: "Азамат құқығының қарапайым тілде түсіндірмесі",
              },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Құқықты қорғаудың 3 қадамы",
              },
              officialDocument: {
                type: Type.STRING,
                description:
                  "eOtinish / Прокуратура / Полицияға жолдауға дайын толық ресми өтініш мәтіні",
              },
            },
            required: [
              "legalArea",
              "relevantLaws",
              "rightsExplanation",
              "steps",
              "officialDocument",
            ],
          },
        },
      });
      return NextResponse.json(JSON.parse(response.text || "{}"));
    }

    return NextResponse.json({ error: "Белгісіз режим" }, { status: 400 });
  } catch (error) {
    console.error("API қатесі:", error);
    return NextResponse.json(
      { error: "ЖИ серверімен байланыс кезінде қате шықты. Қайталап көріңіз." },
      { status: 500 }
    );
  }
}
