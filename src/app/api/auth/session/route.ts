import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-d1';

export async function GET() {
  const session = await getServerSession(authOptions);
  return Response.json(session);
}
