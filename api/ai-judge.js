// AI 정답 판정 — 앞2글자+답이 실제 한국어 낱말인지 Gemini에게 물어봅니다.
// GEMINI_API_KEY는 Vercel 환경변수에만 저장합니다 (index.html에 넣지 않음).
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ real: null, message: "POST 요청만 허용됩니다." });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    // 키가 없으면 판정 불가 → 클라이언트는 정답 목록만으로 채점
    return res.status(200).json({ real: null, message: "GEMINI_API_KEY가 설정되어 있지 않습니다." });
  }

  let body = req.body || {};
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (_) { body = {}; }
  }

  const word = String(body.word || "").replace(/\s+/g, "").slice(0, 20);
  if (!word || word.length < 3) {
    return res.status(400).json({ real: null, message: "판정할 단어가 없습니다." });
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + key;
  const prompt =
    '다음이 실제로 존재하고 자연스럽게 쓰이는 한국어 낱말(합성어·사자성어 포함)인지 판단하세요. ' +
    '맞으면 O, 아니면 X, 오직 한 글자로만 답하세요: "' + word + '"';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        // 2.5 모델은 thinking이 토큰을 먹으므로 끕니다
        generationConfig: { temperature: 0, maxOutputTokens: 10, thinkingConfig: { thinkingBudget: 0 } },
      }),
      signal: controller.signal,
    });

    if (!resp.ok) {
      // 무료 사용량 초과(429) 등 → 판정 불가로 응답
      return res.status(200).json({ real: null, message: "AI 호출 실패 (" + resp.status + ")" });
    }

    const data = await resp.json();
    const text = ((((data.candidates || [])[0] || {}).content || {}).parts || [])
      .map((p) => p.text || "").join("").trim();

    if (!text) return res.status(200).json({ real: null, message: "AI 응답이 비어 있습니다." });
    if (text.includes("O") && !text.includes("X")) return res.status(200).json({ real: true });
    return res.status(200).json({ real: false });
  } catch (e) {
    return res.status(200).json({ real: null, message: String((e && e.message) || e) });
  } finally {
    clearTimeout(timer);
  }
};
