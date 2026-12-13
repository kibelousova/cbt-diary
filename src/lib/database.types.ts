/**
 * Manual TypeScript types matching the Supabase schema.
 */

export interface Thought {
  id: string;
  user_id: string;
  trigger: string;
  thought: string;
  emotion: string;
  emotion_emoji: string;
  intensity: number;
  behavior: string | null;
  created_at: string;
  updated_at: string;
}

export type ThoughtInsert = {
  user_id: string;
  trigger: string;
  thought: string;
  emotion: string;
  emotion_emoji: string;
  intensity: number;
  behavior: string | null;
};

export type ThoughtUpdate = Partial<{
  trigger: string;
  thought: string;
  emotion: string;
  emotion_emoji: string;
  intensity: number;
  behavior: string | null;
}>;
