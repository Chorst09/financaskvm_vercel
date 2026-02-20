import { NextResponse } from 'next/server';

const isMissingOrPlaceholder = (value?: string | null) => {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();
  if (!normalized) return true;

  return (
    normalized.includes('cole_') ||
    normalized.includes('your-') ||
    normalized.includes('exemplo') ||
    normalized.includes('placeholder')
  );
};

export async function GET() {
  const publicApiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
  const publicClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const serverClientId = process.env.GOOGLE_CLIENT_ID;
  const serverClientSecret = process.env.GOOGLE_CLIENT_SECRET;

  const hasApiKey = !isMissingOrPlaceholder(publicApiKey);
  const hasClientId =
    !isMissingOrPlaceholder(publicClientId) ||
    !isMissingOrPlaceholder(serverClientId);
  const hasClientSecret = !isMissingOrPlaceholder(serverClientSecret);
  const enabled = hasApiKey && hasClientId && hasClientSecret;

  return NextResponse.json({
    driveApi: {
      enabled,
      configured: {
        apiKey: hasApiKey,
        clientId: hasClientId,
        clientSecret: hasClientSecret,
      },
      error: enabled ? null : 'Credenciais do Google Drive incompletas ou não configuradas.',
    },
  });
}
