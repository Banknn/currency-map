export type SendResult = 'sent' | 'too-often' | 'failed';

const ENDPOINT = 'https://api.web3forms.com/submit';
const TIMEOUT_MS = 20_000;

/** ส่งผ่าน Web3Forms ถือว่าส่งแล้วเฉพาะเมื่อปลายทางตอบว่า success เท่านั้น */
export async function sendReport(fields: Record<string, unknown>): Promise<SendResult> {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(fields),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 429) return 'too-often';
    const reply = (await res.json()) as { success?: unknown };
    return res.ok && reply.success === true ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}
