import { theme } from '../block/pack';
import { storage } from './storage';

const key = (levelId: string) => `${theme.id}:stars:${levelId}`;

export function getStars(levelId: string): number {
  return Number(storage.getItem(key(levelId))) || 0;
}

export function saveStars(levelId: string, stars: number): void {
  if (stars > getStars(levelId)) storage.setItem(key(levelId), String(stars));
}
