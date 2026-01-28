import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  try {
    // Fetch history starting from issue 12001 as requested, without limit
    const targetUrl = 'https://datachart.500.com/ssq/history/newinc/history.php?start=12001';
    
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      }
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Upstream error: ${response.status}` }, 
        { status: response.status }
      );
    }

    const buffer = await response.arrayBuffer();
    
    // Return raw buffer to client so client can decode GBK using browser's native TextDecoder
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=gbk',
      }
    });
    
  } catch (error) {
    console.error('Proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch lottery history' },
      { status: 500 }
    );
  }
}