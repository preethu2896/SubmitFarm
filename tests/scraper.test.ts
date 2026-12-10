import { beforeEach, describe, expect, it, vi } from 'vitest';
import { extractMetadataFromHtml } from '@/lib/scraper/extract';
import { createPinnedLookup, scrapePublicMetadata, ScrapeContentError, ScrapeTimeoutError } from '@/lib/scraper/fetch';
import { assertSafePublicUrl, isPublicIpAddress, UnsafeUrlError } from '@/lib/scraper/ssrf';

describe('SSRF protections', () => {
  it('blocks private, loopback, metadata, CGNAT, and IPv6 local addresses', () => {
    for (const ip of [
      '127.0.0.1',
      '10.0.0.1',
      '172.16.5.4',
      '192.168.1.10',
      '169.254.169.254',
      '100.64.0.1',
      '0.0.0.0',
      '224.0.0.1',
      '::1',
      '::',
      '::ffff:127.0.0.1',
      '::ffff:169.254.169.254',
      'fc00::1',
      'fe80::1',
      '::127.0.0.1',
      '::10.0.0.1',
      '100::1',
      '2001::1',
      '2002:7f00:1::1',
    ]) {
      expect(isPublicIpAddress(ip)).toBe(false);
    }
    expect(isPublicIpAddress('93.184.216.34')).toBe(true);
    expect(isPublicIpAddress('2606:2800:220:1:248:1893:25c8:1946')).toBe(true);
    expect(isPublicIpAddress('2002:5db8:d822::1')).toBe(true);
  });

  it('rejects unsafe schemes, custom ports, credentials, localhost, and DNS resolving to internal IPs', async () => {
    await expect(assertSafePublicUrl('file:///etc/passwd')).rejects.toBeInstanceOf(UnsafeUrlError);
    await expect(assertSafePublicUrl('https://example.com:8443')).rejects.toBeInstanceOf(UnsafeUrlError);
    await expect(assertSafePublicUrl('http://example.com:25')).rejects.toBeInstanceOf(UnsafeUrlError);
    await expect(assertSafePublicUrl('https://user:pass@example.com')).rejects.toBeInstanceOf(UnsafeUrlError);
    await expect(assertSafePublicUrl('http://localhost:3000')).rejects.toBeInstanceOf(UnsafeUrlError);
    await expect(assertSafePublicUrl('http://metadata.internal')).rejects.toBeInstanceOf(UnsafeUrlError);

    await expect(
      assertSafePublicUrl('https://rebind.example.com', async () => [{ address: '169.254.169.254', family: 4 }]),
    ).rejects.toBeInstanceOf(UnsafeUrlError);

    const safe = await assertSafePublicUrl('https://example.com', async () => [
      { address: '93.184.216.34', family: 4 },
    ]);
    expect(safe.address).toBe('93.184.216.34');
  });
});

describe('HTML metadata extraction', () => {
  it('extracts and resolves safe title, tagline, description, favicon, and ogImage', () => {
    const html = `<!doctype html><html><head>
      <title>Patchwork — Ship calmer release notes</title>
      <meta property="og:description" content="Organize changelogs &amp; share clear updates with users." />
      <link rel="icon" href="/icons/logo.png" />
      <meta property="og:image" content="https://cdn.example.com/og.png" />
    </head></html>`;
    const meta = extractMetadataFromHtml(html, 'https://patchwork.example.com/home');
    expect(meta.title).toBe('Patchwork');
    expect(meta.tagline).toBe('Ship calmer release notes');
    expect(meta.description).toBe('Organize changelogs & share clear updates with users.');
    expect(meta.favicon).toBe('https://patchwork.example.com/icons/logo.png');
    expect(meta.ogImage).toBe('https://cdn.example.com/og.png');
  });

  it('ignores javascript: and data: icon/image URLs', () => {
    const html = `<!doctype html><html><head>
      <title>SafeApp</title>
      <link rel="icon" href="javascript:alert(1)" />
      <meta property="og:image" content="data:image/svg+xml,<svg/>" />
    </head></html>`;
    const meta = extractMetadataFromHtml(html, 'https://safe.example.com');
    expect(meta.title).toBe('SafeApp');
    expect(meta.favicon).toBeNull();
    expect(meta.ogImage).toBeNull();
  });

  it('extracts JSON-LD, body copy, tech signatures, validated socials, platforms, pricing, categories, and screenshots without inventing unknowns', () => {
    const html = `<!doctype html><html><head>
      <title>AcmeBuild — Build APIs faster</title>
      <link rel="manifest" href="/manifest.webmanifest" />
      <link rel="apple-touch-icon" href="/apple-icon.png" />
      <script type="application/ld+json">
        {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "AcmeBuild",
          "description": "AcmeBuild helps software engineering teams build, test, and deploy TypeScript APIs.",
          "applicationCategory": "DeveloperApplication",
          "operatingSystem": ["Web", "Linux"],
          "offers": [{ "@type": "Offer", "price": "0" }, { "@type": "Offer", "price": "29" }],
          "sameAs": ["https://github.com/acme/acmebuild", "https://x.com/acmebuild"]
        }
      </script>
      <script src="/_next/static/chunks/main.js"></script>
      <script src="https://js.stripe.com/v3/"></script>
    </head><body>
      <h1>Ship TypeScript SDKs and CLI tools faster</h1>
      <p>Built for backend engineers and small product teams. Alternative to ManualScripts.</p>
      <p>Available via Free plan or $29/mo Pro plan with CI/CD workflow automation and open source SDK.</p>
      <main>
        <img src="/shots/dashboard.png" width="1200" height="675" alt="Dashboard screenshot" />
        <img src="/icons/1x1.png" width="1" height="1" alt="spacer" />
      </main>
      <a href="/pricing">Pricing</a>
      <a href="https://x.com/intent/tweet?text=hi">Share</a>
      <a href="https://reddit.com/r/acmebuild">Reddit</a>
    </body></html>`;

    const meta = extractMetadataFromHtml(html, 'https://acmebuild.example.com', {
      'x-powered-by': 'Next.js',
      server: 'cloudflare',
    });

    expect(meta.title).toBe('AcmeBuild');
    expect(meta.tagline).toBe('Build APIs faster');
    expect(meta.description).toContain('TypeScript APIs');
    expect(meta.logo).toBe('https://acmebuild.example.com/apple-icon.png');
    expect(meta.manifestUrl).toBe('https://acmebuild.example.com/manifest.webmanifest');
    expect(meta.secondaryUrls).toContain('https://acmebuild.example.com/pricing');
    expect(meta.screenshots).toContain('https://acmebuild.example.com/shots/dashboard.png');
    expect(meta.screenshots).not.toContain('https://acmebuild.example.com/icons/1x1.png');
    expect(meta.technologies).toEqual(expect.arrayContaining(['Next.js', 'Cloudflare', 'Stripe']));
    expect(meta.socialLinks).toEqual({
      github: 'https://github.com/acme/acmebuild',
      x: 'https://x.com/acmebuild',
      reddit: 'https://reddit.com/r/acmebuild',
    });
    expect(meta.categories).toContain('developer-tools');
    expect(meta.categories.length).toBeLessThanOrEqual(3);
    expect(meta.pricing).toBe('Freemium');
    expect(meta.platforms).toEqual(expect.arrayContaining(['Web', 'Linux']));
    expect(meta.audience).toBe('backend engineers and small product teams');
    expect(meta.alternatives).toBe('ManualScripts');
    expect(meta.suggestedSlug).toBe('acmebuild');
    expect(meta.provenance.name).toBe('imported');
    expect(meta.provenance.technologies).toBe('suggested');
  });

  it('flags empty SPA shells honestly without inventing descriptions or categories', () => {
    const html = `<!doctype html><html><head><title>ThinSPA</title></head><body><div id="root"></div><script src="/assets/app.js"></script></body></html>`;
    const meta = extractMetadataFromHtml(html, 'https://thinspa.example.com');
    expect(meta.title).toBe('ThinSPA');
    expect(meta.spaShellDetected).toBe(true);
    expect(meta.extractionStatus).toBe('spa_shell');
    expect(meta.categories).toEqual([]);
    expect(meta.pricing).toBeNull();
    expect(meta.audience).toBeNull();
    expect(meta.warnings[0]).toContain('client-side JavaScript');
  });

  it('uses explicit product evidence and leaves unrelated fields empty', () => {
    const meta = extractMetadataFromHtml(`<html><head>
      <title>Home</title>
      <meta property="og:site_name" content="Capture Studio">
      <meta name="description" content="Free and open source software for video recording and live streaming.">
      <!-- <meta property="og:image" content="/wrong.png"> -->
      <meta property="og:image" content="/cover.png">
    </head><body>
      <nav>Product alternatives to Directory picks</nav>
      <main><h1>Record and stream your screen</h1><p>Use hardware encoding instead of software encoding.</p>
        <a href="/downloads/capture.exe?build=latest">Download</a>
        <a href="/downloads/capture.dmg">Download</a>
        <a href="https://other.example/?ref=https://apps.apple.com/app/other">Partner</a>
      </main>
      <footer><p>Switching from Our Sponsor.</p><p>Sign up for our newsletter.</p></footer>
    </body></html>`, 'https://capture.example.com');
    expect(meta.title).toBe('Capture Studio');
    expect(meta.categories).toEqual(['video-audio']);
    expect(meta.platforms).toEqual(['Mac', 'Windows']);
    expect(meta.ogImage).toBe('https://capture.example.com/cover.png');
    expect(meta.audience).toBeNull();
    expect(meta.alternatives).toBeNull();
  });

  it('distinguishes free to start with a paid tier from explicitly free software', () => {
    const extract = (description: string) => extractMetadataFromHtml(
      `<meta name="description" content="${description}"><h1>Workspace</h1>`,
      'https://workspace.example.com',
    );
    expect(extract('Free to start. Upgrade to our Pro plan for more storage.').pricing).toBe('Freemium');
    expect(extract('Free to start. Create a private workspace and take notes.').pricing).toBeNull();
  });

  it('infers categories from headline cues, multi-currency pricing, audience, and comparison phrases without guessing unknowns', () => {
    const html = `<!doctype html><html><head>
      <title>BrandPulse — Influencer Marketing Platform</title>
      <meta name="description" content="Connect creators and D2C teams in one workspace." />
    </head><body>
      <h1>AI-powered creator campaigns that convert</h1>
      <p>Trusted by independent agencies and SaaS founders. Switching from Spreadsheets.</p>
      <p>Start for free with our free plan, or upgrade for €49/mo billed monthly.</p>
      <a href="https://apps.apple.com/app/brandpulse">Download on the App Store</a>
    </body></html>`;
    const meta = extractMetadataFromHtml(html, 'https://brandpulse.example.com');
    expect(meta.categories).toContain('marketing');
    expect(meta.pricing).toBe('Freemium');
    expect(meta.platforms).toEqual(['iOS']);
    expect(meta.audience).toBe('independent agencies and SaaS founders');
    expect(meta.alternatives).toBe('Spreadsheets');
  });
});

describe('scrapePublicMetadata redirect, enrichment, image validation & bot-block guards', () => {
  const publicDns = async (): Promise<Array<{ address: string; family: number }>> => [
    { address: '93.184.216.34', family: 4 },
  ];

  it('rejects redirects targeting internal/metadata IPs', async () => {
    await expect(
      scrapePublicMetadata('https://example.com', {
        lookup: publicDns,
        transport: async () => ({
          statusCode: 302,
          headers: { location: 'http://169.254.169.254/latest/meta-data/' },
          body: '',
        }),
      }),
    ).rejects.toBeInstanceOf(UnsafeUrlError);
  });

  it('enforces max redirect hops and total 5-second budget', async () => {
    await expect(
      scrapePublicMetadata('https://example.com', {
        maxRedirects: 2,
        lookup: publicDns,
        transport: async () => ({
          statusCode: 302,
          headers: { location: 'https://example.com/next' },
          body: '',
        }),
      }),
    ).rejects.toBeInstanceOf(ScrapeContentError);

    let clock = 1000;
    await expect(
      scrapePublicMetadata('https://example.com', {
        budgetMs: 5000,
        now: () => clock,
        lookup: async () => {
          clock += 5001;
          return [{ address: '93.184.216.34', family: 4 }];
        },
        transport: async () => ({ statusCode: 200, headers: {}, body: '<title>Ok</title>' }),
      }),
    ).rejects.toBeInstanceOf(ScrapeTimeoutError);
  });

  it('supports both single-address and Node autoSelectFamily (all: true) pinned lookups', () => {
    const lookup = createPinnedLookup('93.184.216.34', 4);
    const single = vi.fn();
    lookup('example.com', { family: 4 }, single);
    expect(single).toHaveBeenCalledWith(null, '93.184.216.34', 4);

    const all = vi.fn();
    lookup('example.com', { all: true }, all);
    expect(all).toHaveBeenCalledWith(null, [{ address: '93.184.216.34', family: 4 }]);
  });

  it('prioritizes file-tool metadata and checks only the declared cover when it works', async () => {
    const imageRequests: string[] = [];
    const result = await scrapePublicMetadata('https://files.example.com', {
      lookup: publicDns,
      transport: async ({ url, method }) => {
        if (method === 'HEAD') {
          imageRequests.push(url.pathname);
          return { statusCode: 200, headers: { 'content-type': 'image/png' }, body: '' };
        }
        return {
          statusCode: 200,
          headers: { 'content-type': 'text/html' },
          body: `<html><head>
            <title>Files — PDF, Image &amp; Video Tools</title>
            <meta name="description" content="Merge PDFs and convert files in your browser.">
            <meta property="og:image" content="/cover.png">
            <script type="application/ld+json">{"@type":"SoftwareApplication","screenshot":"/dashboard.png"}</script>
          </head><body>
            <nav>SEO, marketing campaigns, social media and newsletter</nav>
            <main><h1>File tools for everyone</h1><img src="/tool.png" width="800" height="500"></main>
            <footer>Security, privacy and encryption</footer>
          </body></html>`,
        };
      },
    });
    expect(result.categories).toEqual(['productivity', 'video-audio']);
    expect(result.ogImage).toBe('https://files.example.com/cover.png');
    expect(result.screenshots).toEqual([result.ogImage]);
    expect(imageRequests).toContain('/cover.png');
    expect(imageRequests).not.toContain('/dashboard.png');
    expect(imageRequests).not.toContain('/tool.png');
  });

  it('checks linked pages by purpose and reports the real import stages', async () => {
    const stages: string[] = [];
    const requests: string[] = [];
    const pages: Record<string, string> = {
      '/': `<title>Coast — Workflow planning</title>
        <meta name="description" content="A shared planning workspace for small teams.">
        <a href="/about-us">About</a><a href="/en/pricing">Plans</a><a href="/features">Features</a>
        <a href="/downloads">Downloads</a><a href="/pricing">Duplicate pricing link</a>
        <a href="https://coast.example.com.evil.test/pricing">External pricing</a>`,
      '/about-us': '<p>Built for volunteer coordinators.</p><a href="https://x.com/coasttool">X</a>',
      '/en/pricing': '<p>Start on a Free plan or upgrade to the Pro plan.</p>',
      '/features': '<meta property="og:image" content="/official-cover.png"><h1>Features</h1>',
      '/downloads': '<a href="/install/coast.dmg">Download</a>',
    };
    const result = await scrapePublicMetadata('https://coast.example.com', {
      lookup: publicDns,
      enableSecondaryFetch: true,
      onStage: stage => stages.push(stage),
      transport: async ({ url, method }) => {
        requests.push(url.pathname);
        if (method === 'HEAD' && url.pathname === '/official-cover.png') {
          return { statusCode: 200, headers: { 'content-type': 'image/png' }, body: '' };
        }
        const body = pages[url.pathname];
        return { statusCode: body ? 200 : 404, headers: { 'content-type': 'text/html' }, body: body ?? '' };
      },
    });
    expect(stages).toEqual(['website', 'details', 'cover']);
    expect(requests).toEqual(expect.arrayContaining(['/about-us', '/en/pricing', '/features', '/downloads']));
    expect(requests).not.toContain('/pricing');
    expect(result.title).toBe('Coast');
    expect(result.description).toBe('A shared planning workspace for small teams.');
    expect(result.pricing).toBe('Freemium');
    expect(result.platforms).toContain('Mac');
    expect(result.audience).toBe('volunteer coordinators');
    expect(result.socialLinks.x).toBe('https://x.com/coasttool');
    expect(result.screenshots).toEqual(['https://coast.example.com/official-cover.png']);
  });

  it('enriches partial SPA metadata via manifest & pricing pages, validates images, and refuses bot-challenge bypass', async () => {
    await expect(
      scrapePublicMetadata('https://blocked.example.com', {
        lookup: publicDns,
        transport: async () => ({
          statusCode: 403,
          headers: { 'cf-mitigated': 'challenge' },
          body: '<html><title>Just a moment...</title></html>',
        }),
      }),
    ).rejects.toThrow(/automated-access protection/i);

    const enriched = await scrapePublicMetadata('https://app.example.com', {
      lookup: publicDns,
      enableSecondaryFetch: true,
      transport: async ({ url, method }) => {
        if (url.pathname === '/') {
          return {
            statusCode: 200,
            headers: { 'content-type': 'text/html' },
            body: `<!doctype html><html><head>
              <link rel="manifest" href="/manifest.webmanifest" />
              <meta property="og:image" content="/broken.png" />
            </head><body>
              <div id="app"></div>
              <a href="/pricing">Pricing</a>
              <img src="/social/Discord.svg" class="icon-discord" />
              <img src="/sponsors/red.png" alt="Partner logo" width="800" height="240" />
              <img src="/real-shot.png" width="1280" height="720" />
            </body></html>`,
          };
        }
        if (url.pathname === '/manifest.webmanifest') {
          return {
            statusCode: 200,
            headers: { 'content-type': 'application/manifest+json' },
            body: JSON.stringify({
              name: 'AppFromManifest',
              description: 'Clean workspace tool loaded from the web manifest.',
              icons: [{ src: '/manifest-icon.png', sizes: '512x512' }],
            }),
          };
        }
        if (url.pathname === '/pricing') {
          return {
            statusCode: 200,
            headers: { 'content-type': 'text/html' },
            body: '<html><body><h1>Pricing</h1><p>Start with our Free plan or upgrade for $19/mo Pro plan.</p></body></html>',
          };
        }
        if (method === 'HEAD' && url.pathname === '/broken.png') {
          return { statusCode: 404, headers: {}, body: '' };
        }
        if (method === 'HEAD' && /\.(png|ico)$/.test(url.pathname)) {
          return { statusCode: 200, headers: { 'content-type': 'image/png' }, body: '' };
        }
        return { statusCode: 404, headers: {}, body: '' };
      },
    });

    expect(enriched.title).toBe('AppFromManifest');
    expect(enriched.description).toBe('Clean workspace tool loaded from the web manifest.');
    expect(enriched.logo).toBe('https://app.example.com/manifest-icon.png');
    expect(enriched.pricing).toBe('Freemium');
    expect(enriched.screenshots).toEqual(['https://app.example.com/real-shot.png']);
    expect(enriched.ogImage).toBe('https://app.example.com/real-shot.png');
  });
});

describe('POST /api/scrape route', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('enforces same-origin, JSON, size limit, SSRF rejection, timeout, and rate limiting', async () => {
    const ssrfMod = await import('@/lib/scraper/ssrf');
    const fetchMod = await import('@/lib/scraper/fetch');
    vi.doMock('@/lib/scraper/fetch', () => ({
      ...fetchMod,
      scrapePublicMetadata: vi.fn(async (url: string) => {
        if (url.includes('127.0.0.1')) throw new ssrfMod.UnsafeUrlError('Blocked');
        if (url.includes('slow.example')) throw new fetchMod.ScrapeTimeoutError('Timeout');
        return {
          title: 'DemoTool',
          tagline: 'Simple demo tagline',
          description: 'A clear product description for founders.',
          favicon: 'https://demo.example/icon.png',
          ogImage: null,
          finalUrl: url,
        };
      }),
    }));

    const { POST } = await import('@/app/api/scrape/route');
    const { resetScrapeRateLimit } = await import('@/lib/scraper/rate-limit');
    resetScrapeRateLimit();

    const makeReq = (body: unknown, opts?: { origin?: string; contentType?: string; accept?: string }): Request =>
      new Request('http://localhost:3000/api/scrape', {
        method: 'POST',
        headers: {
          origin: opts?.origin ?? 'http://localhost:3000',
          'content-type': opts?.contentType ?? 'application/json',
          accept: opts?.accept ?? 'application/json',
        },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      });

    expect((await POST(makeReq({ url: 'https://demo.example' }, { origin: 'https://evil.invalid' }))).status).toBe(403);
    expect((await POST(makeReq({ url: 'https://demo.example' }, { contentType: 'text/plain' }))).status).toBe(415);
    expect((await POST(makeReq('x'.repeat(4097)))).status).toBe(413);
    expect((await POST(makeReq({ url: 'http://127.0.0.1' }))).status).toBe(400);
    expect((await POST(makeReq({ url: 'https://slow.example' }))).status).toBe(504);

    const ok = await POST(makeReq({ url: 'https://demo.example' }));
    expect(ok.status).toBe(200);
    expect(await ok.json()).toMatchObject({
      title: 'DemoTool',
      tagline: 'Simple demo tagline',
      description: 'A clear product description for founders.',
      favicon: 'https://demo.example/icon.png',
      ogImage: null,
      screenshots: [],
    });

    const streamed = await POST(makeReq({ url: 'https://demo.example' }, { accept: 'application/x-ndjson' }));
    expect(streamed.headers.get('content-type')).toContain('application/x-ndjson');
    const records = (await streamed.text()).trim().split('\n').map(line => JSON.parse(line));
    expect(records.at(-1)).toMatchObject({ type: 'result', status: 200, data: { title: 'DemoTool' } });

    for (let i = 0; i < 8; i += 1) {
      await POST(makeReq({ url: 'https://demo.example' }));
    }
    expect((await POST(makeReq({ url: 'https://demo.example' }))).status).toBe(429);
  });
});
