import Image from 'next/image';
import { directoryRatingDate, getDirectoryRatings, isTestedDirectory, type PublicDirectory } from '@/lib/directories/public-catalog';

export function DirectoryIcon({ directory }: { directory: PublicDirectory }) {
  return <span className="directory-identity-icon" aria-hidden="true">
    {directory.logo
      ? <Image src={directory.logo.url} width={32} height={32} alt="" unoptimized />
      : directory.name.slice(0, 1).toUpperCase()}
  </span>;
}

export function DirectoryRatings({ directory, showDate = false }: { directory: PublicDirectory; showDate?: boolean }) {
  const [dr3, dr4] = getDirectoryRatings(directory);
  return <div className="directory-rating">
    <dl>
      <div><dt>DR3</dt><dd>{dr3 ?? 'Unknown'}</dd></div>
      <div><dt>DR4</dt><dd>{dr4 ?? 'Unknown'}</dd></div>
    </dl>
    <a href="https://ahrefs.com/" rel="noopener noreferrer" target="_blank">Domain Rating by Ahrefs</a>
    {showDate && directoryRatingDate && (dr3 !== null || dr4 !== null) && <small>Retrieved <time dateTime={directoryRatingDate}>{directoryRatingDate}</time></small>}
  </div>;
}

export function DirectoryStatus({ directory }: { directory: PublicDirectory }) {
  return isTestedDirectory(directory)
    ? <span className="directory-tag-tested">Tested SubmitFarm MCP</span>
    : <span>Researched</span>;
}
