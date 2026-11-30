import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const UPSTREAM_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
).replace(/\/+$/, '');

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { path } = await context.params;
  const joinedPath = (path || []).join('/');
  const targetUrl = `${UPSTREAM_API_BASE}/${joinedPath}${req.nextUrl.search}`;

  const forwardHeaders = new Headers();
  const authorization = req.headers.get('authorization');
  const contentType = req.headers.get('content-type');
  const idempotencyKey = req.headers.get('idempotency-key');
  const accept = req.headers.get('accept');

  if (authorization) forwardHeaders.set('authorization', authorization);
  if (contentType) forwardHeaders.set('content-type', contentType);
  if (idempotencyKey) forwardHeaders.set('idempotency-key', idempotencyKey);
  if (accept) forwardHeaders.set('accept', accept);

  forwardHeaders.set('ngrok-skip-browser-warning', 'true');
  forwardHeaders.set('user-agent', 'amigos-crm-proxy/1.0');

  const method = req.method.toUpperCase();
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const bodyBuffer = hasBody ? await req.arrayBuffer() : undefined;

  try {
    const upstreamRes = await fetch(targetUrl, {
      method,
      headers: forwardHeaders,
      body: hasBody && bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
      cache: 'no-store',
    });

    const responseHeaders = new Headers();
    const resContentType = upstreamRes.headers.get('content-type');
    const resIdempotencyKey = upstreamRes.headers.get('idempotency-key');
    const resIdempotencyReplayed = upstreamRes.headers.get('idempotency-replayed');

    if (resContentType) responseHeaders.set('content-type', resContentType);
    if (resIdempotencyKey) responseHeaders.set('idempotency-key', resIdempotencyKey);
    if (resIdempotencyReplayed) responseHeaders.set('idempotency-replayed', resIdempotencyReplayed);

    if (upstreamRes.status === 204 || upstreamRes.status === 304) {
      return new NextResponse(null, {
        status: upstreamRes.status,
        headers: responseHeaders,
      });
    }

    const resBuffer = await upstreamRes.arrayBuffer();
    return new NextResponse(resBuffer, {
      status: upstreamRes.status,
      headers: responseHeaders,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upstream API request failed';
    return NextResponse.json(
      {
        statusCode: 502,
        message: `Failed to reach API server: ${message}`,
      },
      { status: 502 },
    );
  }
}

export async function GET(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, context);
}

export async function POST(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, context);
}

export async function PUT(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, context);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, context);
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, context);
}
