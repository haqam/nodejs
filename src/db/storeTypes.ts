import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import type { FeedItemSeed } from './seedManifest.js';

export interface StoredFeedItem extends FeedItemSeed {
  likesCount: number;
  bookmarksCount: number;
  sharesCount: number;
  createdAt: string;
}

export interface UserPreferences {
  arabicFont: 'noorehuda' | 'alqalam' | 'scheherazade';
  arabicSize: number;
  showTranslation: boolean;
  showTransliteration: boolean;
  autoPlayAudio: boolean;
  reciterId: string;
}

export interface UserNote {
  itemKey: string;
  text: string;
  updatedAt: string;
}

export interface StoredUserState {
  clientId: string;
  likedKeys: string[];
  bookmarkedKeys: string[];
  notes: UserNote[];
  preferences: UserPreferences;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  arabicFont: 'noorehuda',
  arabicSize: 32,
  showTranslation: true,
  showTransliteration: false,
  autoPlayAudio: false,
  reciterId: 'ar.alafasy',
};

export async function loadVerifiedSeed(): Promise<FeedItemSeed[]> {
  const raw = await fs.readFile(path.join(config.dataDir, 'verified-seed.json'), 'utf8');
  const seed: unknown = JSON.parse(raw);
  if (!Array.isArray(seed) || seed.length === 0) {
    throw new Error('The verified seed file must contain at least one feed item.');
  }
  return seed as FeedItemSeed[];
}
