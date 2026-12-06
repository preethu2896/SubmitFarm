import { ImageResponse } from 'next/og';
export const alt = 'SubmitFarm — Launch your product. Get useful feedback.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function OpenGraphImage(): ImageResponse {
  return new ImageResponse(<div style={{ width: '100%', height: '100%', background: '#080c09', color: '#e9eee9', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 85 }}><div style={{ fontSize: 30, color: '#a9d77b', display: 'flex', marginBottom: 40 }}>submitfarm.</div><div style={{ fontSize: 77, letterSpacing: -3, lineHeight: 1.1, display: 'flex' }}>Good ideas need</div><div style={{ fontSize: 77, letterSpacing: -3, lineHeight: 1.1, color: '#a9d77b', display: 'flex' }}>room to grow.</div><div style={{ fontSize: 22, color: '#a0ada3', display: 'flex', marginTop: 38 }}>Launch your product. Exchange useful feedback.</div></div>, size);
}
