import { EntryStore } from './entry-store';

describe('EntryStore', () => {
  const store = new EntryStore();

  it('loads both collections from db/', () => {
    expect(new Set(store.entries.map((entry) => entry.type))).toEqual(new Set(['component', 'feature']));
  });

  it('finds every entry by slug', () => {
    for (const entry of store.entries) expect(store.findBySlug(entry.slug)).toBe(entry);
    expect(store.findBySlug('missing')).toBeUndefined();
  });
});
