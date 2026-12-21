import { Injectable, NotFoundException } from '@nestjs/common';
import { EntryStore } from '../storage/entry-store';
import type { StoredSection, StoredComponentContent, StoredFeatureContent } from '../storage/schemas/stored-entry.schema';

export interface LibraryContentView {
  slug: string;
  overview: string;
  sections: StoredSection[];
  dependencies: string[];
  component?: StoredComponentContent;
  feature?: StoredFeatureContent;
}

@Injectable()
export class LibraryService {
  constructor(private readonly store: EntryStore) {}

  async findBySlug(slug: string): Promise<LibraryContentView> {
    const entry = this.store.findBySlug(slug);

    if (!entry) throw new NotFoundException(`Library content "${slug}" was not found.`);

    const { overview, sections, dependencies, component, feature } = entry;
    return {
      slug,
      overview,
      sections,
      dependencies,
      ...(component && { component: { ...component, variants: component.variants ?? [] } }),
      ...(feature && { feature })
    };
  }
}
