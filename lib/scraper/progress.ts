export const WEBSITE_IMPORT_TIMEOUT_MS = 20_000;
export const WEBSITE_IMPORT_STREAM = 'application/x-ndjson';

export const IMPORT_STAGES = [
  { id: 'website', label: 'Read website' },
  { id: 'details', label: 'Check product details' },
  { id: 'cover', label: 'Check cover image' },
] as const;

export type ImportStage = (typeof IMPORT_STAGES)[number]['id'];

export async function readWebsiteImport(response: Response, onStage: (stage: ImportStage) => void) {
  if (!response.headers.get('content-type')?.includes(WEBSITE_IMPORT_STREAM) || !response.body) {
    return { ok: response.ok, data: await response.json().catch(() => ({})) };
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) throw new Error('The import ended early. Retry or enter details manually.');
      pending += value;
      const lines = pending.split('\n');
      pending = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.trim()) continue;
        const event = JSON.parse(line);
        if (event.type === 'result') return { ok: event.status === 200, data: event.data };
        if (event.type === 'stage' && IMPORT_STAGES.some(stage => stage.id === event.stage)) onStage(event.stage);
      }
    }
  } finally {
    void reader.cancel().catch(() => {});
  }
}
