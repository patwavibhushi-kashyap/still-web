export type CardType =
  | 'wild_fact'
  | 'photograph'
  | 'hot_take'
  | 'did_you_know'
  | 'sit_with_this';

export type Category =
  | 'science_space'
  | 'people_culture'
  | 'nature_earth'
  | 'philosophy_ideas'
  | 'art_creativity'
  | 'weird_wonderful';

export interface Card {
  id: string;
  type: CardType;
  visual_description?: string;
  body_text: string;
  source_line: string;
  unsplash_search?: string;
  is_earned?: boolean;
  warm_tint?: boolean;
  earned_header?: string;
}

export interface UserProfile {
  id: string | null;
  name: string;
  categories: Category[];
  is_anonymous: boolean;
}

export type BatchKind = 'standard' | 'earned';
