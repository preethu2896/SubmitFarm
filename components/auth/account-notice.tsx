import Link from 'next/link';

export function AccountNotice({ blocked = false }: { blocked?: boolean }): React.JSX.Element {
  return <section className="auth-panel"><h1>{blocked ? 'This account is unavailable.' : 'Account connection unavailable.'}</h1>
    <p>{blocked ? 'Your sign-in identity cannot access this workspace. Contact support if this was unexpected.' :
      'We could not verify the account connection. No private account data has been loaded. Try again after the connection is restored.'}</p>
    <Link className="button button-secondary" href="/contact">Contact support</Link></section>;
}
