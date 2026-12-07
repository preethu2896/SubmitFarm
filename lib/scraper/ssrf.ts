import dns from 'node:dns/promises';
import net from 'node:net';

export interface DnsRecord {
  address: string;
  family: number;
}

export type LookupAllFn = (hostname: string) => Promise<readonly DnsRecord[]>;

export class UnsafeUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsafeUrlError';
  }
}

function parseIpv4Parts(ip: string): [number, number, number, number] | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  const nums: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    nums.push(n);
  }
  return nums as [number, number, number, number];
}

export function isPublicIpv4(ip: string): boolean {
  const p = parseIpv4Parts(ip);
  if (!p) return false;
  const [a, b, c] = p;
  if (a === 0) return false; // 0.0.0.0/8 ("this" network)
  if (a === 10) return false; // 10.0.0.0/8 (RFC1918)
  if (a === 100 && b >= 64 && b <= 127) return false; // 100.64.0.0/10 (CGNAT)
  if (a === 127) return false; // 127.0.0.0/8 (loopback)
  if (a === 169 && b === 254) return false; // 169.254.0.0/16 (link-local / cloud metadata)
  if (a === 172 && b >= 16 && b <= 31) return false; // 172.16.0.0/12 (RFC1918)
  if (a === 192 && b === 0 && c === 0) return false; // 192.0.0.0/24 (IETF protocol)
  if (a === 192 && b === 0 && c === 2) return false; // 192.0.2.0/24 (TEST-NET-1)
  if (a === 192 && b === 168) return false; // 192.168.0.0/16 (RFC1918)
  if (a === 198 && (b === 18 || b === 19)) return false; // 198.18.0.0/15 (benchmarking)
  if (a === 198 && b === 51 && c === 100) return false; // 198.51.100.0/24 (TEST-NET-2)
  if (a === 203 && b === 0 && c === 113) return false; // 203.0.113.0/24 (TEST-NET-3)
  if (a >= 224) return false; // 224.0.0.0/4 multicast + 240.0.0.0/4 reserved + broadcast
  return true;
}

function expandIpv6(ip: string): number[] | null {
  const clean = ip.split('%')[0].toLowerCase();
  const halves = clean.split('::');
  if (halves.length > 2) return null;

  const parseGroups = (segment: string): number[] | null => {
    if (!segment) return [];
    const tokens = segment.split(':');
    const out: number[] = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const token = tokens[i];
      if (token.includes('.')) {
        if (i !== tokens.length - 1) return null;
        const v4 = parseIpv4Parts(token);
        if (!v4) return null;
        out.push((v4[0] << 8) | v4[1], (v4[2] << 8) | v4[3]);
      } else {
        if (!/^[0-9a-f]{1,4}$/.test(token)) return null;
        out.push(Number.parseInt(token, 16));
      }
    }
    return out;
  };

  const left = parseGroups(halves[0]);
  if (!left) return null;
  if (halves.length === 1) return left.length === 8 ? left : null;
  const right = parseGroups(halves[1]);
  if (!right) return null;
  const missing = 8 - left.length - right.length;
  if (missing < 1) return null;
  return [...left, ...Array<number>(missing).fill(0), ...right];
}

export function isPublicIpv6(ip: string): boolean {
  const groups = expandIpv6(ip);
  if (!groups) return false;
  // ::/96 IPv4-compatible IPv6 (including :: and ::1)
  if (groups.slice(0, 6).every(g => g === 0)) return false;
  // ::ffff:0:0/96 IPv4-mapped IPv6
  if (groups.slice(0, 5).every(g => g === 0) && groups[5] === 0xffff) {
    const v4 = `${groups[6] >> 8}.${groups[6] & 0xff}.${groups[7] >> 8}.${groups[7] & 0xff}`;
    return isPublicIpv4(v4);
  }
  // 100::/64 Discard-Only (RFC 6666)
  if (groups[0] === 0x0100 && groups[1] === 0 && groups[2] === 0 && groups[3] === 0) return false;
  // 2001::/32 Teredo
  if (groups[0] === 0x2001 && groups[1] === 0) return false;
  // 2002::/16 6to4 (block when embedded IPv4 is non-public)
  if (groups[0] === 0x2002) {
    const v4 = `${groups[1] >> 8}.${groups[1] & 0xff}.${groups[2] >> 8}.${groups[2] & 0xff}`;
    if (!isPublicIpv4(v4)) return false;
  }
  // 64:ff9b::/96 and 64:ff9b:1::/48 NAT64
  if (groups[0] === 0x0064 && groups[1] === 0xff9b && groups[2] <= 1) return false;
  // fc00::/7 Unique local address
  if ((groups[0] & 0xfe00) === 0xfc00) return false;
  // fe80::/10 Link-local
  if ((groups[0] & 0xffc0) === 0xfe80) return false;
  // ff00::/8 Multicast
  if ((groups[0] & 0xff00) === 0xff00) return false;
  // 2001:db8::/32 documentation
  if (groups[0] === 0x2001 && groups[1] === 0x0db8) return false;
  return true;
}

export function isPublicIpAddress(ip: string): boolean {
  const ipVersion = net.isIP(ip);
  if (ipVersion === 4) return isPublicIpv4(ip);
  if (ipVersion === 6) return isPublicIpv6(ip);
  return false;
}

const forbiddenHostSuffixes = ['.localhost', '.local', '.internal', '.arpa', '.home.arpa'];

export function parseCandidateUrl(rawUrl: string): URL {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) {
    throw new UnsafeUrlError('Enter a valid website URL.');
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new UnsafeUrlError('Enter a valid website URL.');
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new UnsafeUrlError('Only HTTP and HTTPS URLs are allowed.');
  }
  if (parsed.port !== '') {
    throw new UnsafeUrlError('Custom ports are not allowed.');
  }
  if (parsed.username || parsed.password) {
    throw new UnsafeUrlError('URLs with embedded credentials are not allowed.');
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
  if (!host || host === 'localhost' || forbiddenHostSuffixes.some(suffix => host.endsWith(suffix))) {
    throw new UnsafeUrlError('Private or local network hosts are not allowed.');
  }
  return parsed;
}

const defaultLookup: LookupAllFn = async (hostname: string) =>
  dns.lookup(hostname, { all: true, verbatim: true });

export interface ValidatedTarget {
  url: URL;
  address: string;
  family: 4 | 6;
}

export async function assertSafePublicUrl(
  rawUrl: string,
  lookup: LookupAllFn = defaultLookup,
): Promise<ValidatedTarget> {
  const url = parseCandidateUrl(rawUrl);
  const host = url.hostname.replace(/^\[|\]$/g, '');

  if (net.isIP(host)) {
    if (!isPublicIpAddress(host)) {
      throw new UnsafeUrlError('Private or reserved IP addresses are not allowed.');
    }
    return { url, address: host, family: net.isIPv4(host) ? 4 : 6 };
  }

  let records: readonly DnsRecord[];
  try {
    records = await lookup(host);
  } catch {
    throw new UnsafeUrlError('Website host could not be resolved.');
  }

  if (!records.length) {
    throw new UnsafeUrlError('Website host could not be resolved.');
  }

  for (const record of records) {
    if (!isPublicIpAddress(record.address)) {
      throw new UnsafeUrlError('Target resolves to a non-public IP address.');
    }
  }

  const preferred = records.find(r => net.isIPv4(r.address)) ?? records[0];
  return {
    url,
    address: preferred.address,
    family: net.isIPv4(preferred.address) ? 4 : 6,
  };
}
