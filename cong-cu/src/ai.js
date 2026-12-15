// Phần AI: gọi Claude (Anthropic SDK chính thức) để viết bản đồ học thuật đầy đủ.
// Chỉ chạy khi có mạng và người dùng đã nhập khóa API của mình (lưu trên chính máy họ).
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5-5";


function extractJsonLocal(text){
  let t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/,"");
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b < 0) throw new Error("AI không trả về JSON.");
  return JSON.parse(t.slice(a, b + 1));
}

export async function aiAnalyze({ apiKey, ref, text, hint, effort = "high", onProgress, signal }) {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const SYSTEM = window.BD.AI_PROMPT;
  const user = `ĐOẠN KINH THÁNH: ${ref || "(người dùng không ghi tham chiếu)"}
GỢI Ý TỪ BỘ PHÂN TÍCH OFFLINE (chỉ để tham khảo, hãy tự kiểm chứng): thể loại = ${hint.genre} (${hint.subtype || ""}); số câu = ${hint.verseCount}.

BẢN VĂN:
${text}

Hãy soạn bản đồ thể loại văn theo lược đồ JSON.`;
  const params = {
    model: MODEL,
    max_tokens: 32000,
    output_config: { effort },
    system: SYSTEM,
    messages: [{ role: "user", content: user }],
  };
  let chars = 0;
  const run = async (withFallback) => {
    const stream = withFallback
      ? client.beta.messages.stream({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }, { signal })
      : client.messages.stream(params, { signal });
    stream.on("text", (delta) => { chars += delta.length; onProgress && onProgress(chars); });
    return stream.finalMessage();
  };
  let msg;
  try { msg = await run(true); }
  catch (e) {
    // nếu tài khoản chưa hỗ trợ tham số dự phòng, gửi lại bản thường một lần
    if (e instanceof Anthropic.BadRequestError && /fallback|beta/i.test(e.message)) { chars = 0; msg = await run(false); }
    else throw e;
  }
  if (msg.stop_reason === "refusal") throw new Error("AI từ chối yêu cầu này. Hãy thử lại hoặc dùng bản offline.");
  if (msg.stop_reason === "max_tokens") throw new Error("Đoạn quá dài cho một bản đồ. Hãy chia nhỏ đoạn Kinh Thánh.");
  const out = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  const map = window.BD.extractJson(out);
  map.usage = msg.usage;
  return map;
}

export function errorText(e){
  if (e instanceof Anthropic.AuthenticationError) return "Khóa API không đúng hoặc đã bị thu hồi.";
  if (e instanceof Anthropic.PermissionDeniedError) return "Khóa API không có quyền dùng mô hình này.";
  if (e instanceof Anthropic.RateLimitError) return "Đang gửi quá nhiều yêu cầu; chờ một phút rồi thử lại.";
  if (e instanceof Anthropic.APIConnectionError) return "Không kết nối được tới máy chủ AI. Kiểm tra mạng.";
  if (e instanceof Anthropic.APIError) return `Lỗi từ máy chủ AI (${e.status}): ${e.message}`;
  return e && e.message ? e.message : String(e);
}

window.BDAI = { aiAnalyze, errorText, MODEL };
