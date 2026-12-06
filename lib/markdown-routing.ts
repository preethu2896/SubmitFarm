export function markdownTarget(path: string, accept: string | null): string | null {
  if (path.startsWith('/api/') || path.startsWith('/_next/')) return null;
  const extension = path.endsWith('.md');
  const negotiated = accept?.split(',').some(part => {
    const [type, ...parameters] = part.trim().split(';');
    const weight = parameters.find(parameter => parameter.trim().startsWith('q='));
    return type === 'text/markdown' && (!weight || Number(weight.trim().slice(2)) > 0);
  });
  if (!extension && !negotiated) return null;
  const target = extension ? path.slice(0, -3) : path;
  return target === '/index' ? '/' : target;
}
