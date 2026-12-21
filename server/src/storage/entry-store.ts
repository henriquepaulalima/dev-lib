import { Injectable } from '@nestjs/common';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { EntryType, StoredEntry } from './schemas/stored-entry.schema';

// src/storage and dist/storage sit at the same depth, so this resolves to the repository's db/ in both.
const DATA_ROOT = join(__dirname, '../../../db');
const COLLECTIONS: EntryType[] = ['component', 'feature'];

/** Entries from db/, read once at startup. A missing or malformed file stops the server from starting. */
@Injectable()
export class EntryStore {
  readonly entries: readonly StoredEntry[];
  private readonly bySlug: Map<string, StoredEntry>;

  constructor() {
    this.entries = COLLECTIONS.flatMap((collection) => this.readCollection(collection));
    this.bySlug = new Map(this.entries.map((entry) => [entry.slug, entry]));
  }

  findBySlug(slug: string): StoredEntry | undefined {
    return this.bySlug.get(slug);
  }

  private readCollection(collection: EntryType): StoredEntry[] {
    const directory = join(DATA_ROOT, collection);

    return readdirSync(directory).filter((file) => file.endsWith('.data.json')).sort().flatMap((file) => {
      const parsed: unknown = JSON.parse(readFileSync(join(directory, file), 'utf8'));
      if (!Array.isArray(parsed)) throw new Error(`db/${collection}/${file} must contain a JSON array.`);
      return parsed as StoredEntry[];
    });
  }
}
