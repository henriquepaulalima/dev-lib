import { Module } from '@nestjs/common';
import { EntryStore } from './entry-store';

@Module({
  providers: [EntryStore],
  exports: [EntryStore]
})
export class StorageModule {}
