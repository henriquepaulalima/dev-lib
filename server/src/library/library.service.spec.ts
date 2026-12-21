import type { EntryStore } from '../storage/entry-store';
import { LibraryService } from './library.service';

describe('LibraryService', () => {
  const base = { title: 'Title', summary: 'Summary', tags: ['tag'], sections: [], dependencies: [] };
  const entries: Record<string, unknown> = {
    dialog: { ...base, slug: 'dialog', type: 'component', overview: 'Dialog', component: { variants: [{ slug: 'inner' }] } },
    tabs: { ...base, slug: 'tabs', type: 'component', overview: 'Tabs', component: {} },
    websocket: { ...base, slug: 'websocket', type: 'feature', overview: 'Sockets', feature: { variants: [], sources: [] } }
  };
  const service = new LibraryService({ findBySlug: (slug: string) => entries[slug] } as unknown as EntryStore);

  it('returns only the content fields of components and features', async () => {
    await expect(service.findBySlug('dialog')).resolves.toEqual({
      slug: 'dialog', overview: 'Dialog', sections: [], dependencies: [], component: { variants: [{ slug: 'inner' }] }
    });
    await expect(service.findBySlug('websocket')).resolves.toEqual({
      slug: 'websocket', overview: 'Sockets', sections: [], dependencies: [], feature: { variants: [], sources: [] }
    });
  });

  it('defaults missing component variants to an empty list', async () => {
    await expect(service.findBySlug('tabs')).resolves.toMatchObject({ component: { variants: [] } });
  });

  it('rejects unknown slugs', async () => {
    await expect(service.findBySlug('missing')).rejects.toThrow('Library content "missing" was not found.');
  });
});
