export interface Directory { id: string; name: string; url: string; submitUrl: string; kind: 'Launch platform' | 'Software directory' | 'Startup directory' | 'AI directory'; method: 'api' | 'browser'; status: 'verified-api' | 'needs-review'; description: string; source: string }
export const directories: readonly Directory[] = [
  { id: 'curlship', name: 'CurlShip', url: 'https://curlship.com', submitUrl: 'https://curlship.com/api/submit', kind: 'Software directory', method: 'api', status: 'verified-api', description: 'A directory with a documented free submission API for product URLs.', source: 'https://curlship.com/llms.txt' },
  ...[
    ['product-hunt','Product Hunt','https://www.producthunt.com','https://www.producthunt.com/posts/new','Launch platform'],
    ['sourceforge','SourceForge','https://sourceforge.net','https://sourceforge.net/software/','Software directory'],
    ['g2','G2','https://www.g2.com','https://www.g2.com','Software directory'],
    ['capterra','Capterra','https://www.capterra.com','https://www.capterra.com','Software directory'],
    ['crunchbase','Crunchbase','https://www.crunchbase.com','https://www.crunchbase.com','Startup directory'],
    ['fazier','Fazier','https://fazier.com','https://fazier.com/submit','Launch platform'],
    ['saashub','SaaSHub','https://www.saashub.com','https://www.saashub.com/submit','Software directory'],
    ['alternative-to','AlternativeTo','https://alternativeto.net','https://alternativeto.net','Software directory'],
    ['devhunt','DevHunt','https://devhunt.org','https://devhunt.org','Launch platform'],
    ['uneed','Uneed','https://www.uneed.best','https://www.uneed.best','Launch platform'],
    ['betalist','BetaList','https://betalist.com','https://betalist.com','Startup directory'],
    ['futurepedia','Futurepedia','https://www.futurepedia.io','https://www.futurepedia.io','AI directory'],
  ].map(([id,name,url,submitUrl,kind]) => ({ id,name,url,submitUrl,kind:kind as Directory['kind'],method:'browser' as const,status:'needs-review' as const,description:`A destination to evaluate for a relevant product listing. Check ${name}’s current eligibility, submission form, and terms before submitting.`,source:url })),
];
export function getDirectory(id: string): Directory | undefined { return directories.find(d => d.id === id); }
export const directoryPreview = directories.slice(0, 4);
