import { Injectable, NotFoundException } from '@nestjs/common';
import { EntryStore } from '../storage/entry-store';
import type { EntryType, StoredEntry } from '../storage/schemas/stored-entry.schema';

export interface CatalogSummary {
  slug: string;
  type: EntryType;
  title: string;
  summary: string;
  tags: string[];
  subcomponents: CatalogSubcomponentSummary[];
}

export interface CatalogSubcomponentSummary {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
}

const MAX_SEARCH_TERMS = 5;

@Injectable()
export class CatalogService {
  private readonly entries: CatalogSummary[];

  constructor(store: EntryStore) {
    this.entries = store.entries.map((entry) => this.toSummary(entry));
  }

  async search(query = '', type?: string): Promise<CatalogSummary[]> {
    const normalizedQuery = query.trim().slice(0, 100);
    const terms = normalizedQuery.split(/\s+/).filter(Boolean).slice(0, MAX_SEARCH_TERMS)
      .map((term) => term.toLocaleLowerCase());
    const entries = this.entries
      .filter((entry) => type !== 'component' && type !== 'feature' || entry.type === type)
      .filter((entry) => terms.every((term) => this.searchableText(entry).some((text) => text.includes(term))));

    return entries.sort((left, right) => this.relevance(right, normalizedQuery) - this.relevance(left, normalizedQuery)
      || left.title.localeCompare(right.title));
  }

  async findBySlug(slug: string): Promise<CatalogSummary> {
    const entry = this.entries.find((candidate) => candidate.slug === slug);

    if (!entry) throw new NotFoundException(`Catalog entry "${slug}" was not found.`);
    return entry;
  }

  private searchableText(entry: CatalogSummary): string[] {
    return [
      entry.title,
      entry.summary,
      entry.type,
      ...entry.tags,
      ...entry.subcomponents.flatMap((variant) => [variant.title, variant.summary, ...variant.tags])
    ].map((text) => text.toLocaleLowerCase());
  }

  private relevance(entry: CatalogSummary, query: string): number {
    if (!query) return 0;
    const needle = query.toLocaleLowerCase();
    const title = entry.title.toLocaleLowerCase();
    if (title === needle) return 100;
    if (title.startsWith(needle)) return 50;
    if (entry.tags.some((tag) => tag.toLocaleLowerCase() === needle)) return 25;
    if (entry.subcomponents.some((variant) => variant.title.toLocaleLowerCase() === needle)) return 20;
    if (title.includes(needle)) return 10;
    return 1;
  }

  private toSummary({ slug, type, title, summary, tags, component }: StoredEntry): CatalogSummary {
    return {
      slug,
      type,
      title,
      summary,
      tags,
      subcomponents: (component?.variants ?? []).map((variant) => ({
        slug: variant.slug,
        title: variant.title,
        summary: variant.summary,
        tags: variant.tags
      }))
    };
  }
}
