export interface AdminVerifyEnv {
  ADMIN_PASSCODE?: string;
}

export interface AdminVerifyContext {
  request: Request;
  env: AdminVerifyEnv;
}

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

async function constantTimeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

export const onRequestPost = async (context: AdminVerifyContext): Promise<Response> => {
  const expected =
    typeof context.env?.ADMIN_PASSCODE === 'string' ? context.env.ADMIN_PASSCODE.trim() : '';

  if (!expected) {
    return jsonResponse(
      { ok: false, error: '관리자 비밀번호 환경 변수(ADMIN_PASSCODE)가 설정되지 않았습니다.' },
      503
    );
  }

  let payload: unknown;
  try {
    payload = await context.request.json();
  } catch {
    return jsonResponse({ ok: false, error: '잘못된 요청 형식입니다.' }, 400);
  }

  const rawPasscode =
    payload && typeof payload === 'object' && 'passcode' in payload
      ? (payload as { passcode?: unknown }).passcode
      : undefined;

  const submitted = typeof rawPasscode === 'string' ? rawPasscode.trim() : '';

  if (!submitted || submitted.length > 256) {
    return jsonResponse({ ok: false, error: '비밀번호가 올바르지 않습니다.' }, 401);
  }

  const isMatch = await constantTimeEqual(submitted, expected);
  if (!isMatch) {
    return jsonResponse({ ok: false, error: '비밀번호가 올바르지 않습니다.' }, 401);
  }

  return jsonResponse({ ok: true }, 200);
};
