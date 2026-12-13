import { useEffect, useState } from 'react';
import { supabase, type Thought } from '@/lib/supabase';
import type { ThoughtEntry } from '@/types';

function mapToEntry(row: Thought): ThoughtEntry {
  return {
    id: row.id,
    trigger: row.trigger,
    thought: row.thought,
    emotion: row.emotion,
    emotionEmoji: row.emotion_emoji,
    intensity: row.intensity,
    behavior: row.behavior ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function useSupabaseData(userId: string) {
  const [entries, setEntries] = useState<ThoughtEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchEntries() {
      try {
        const { data, error } = await supabase
          .from('thoughts')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (active) setEntries((data ?? []).map(mapToEntry));
      } catch {
        if (active) setLoadFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchEntries();
    return () => { active = false; };
  }, [userId]);

  async function saveEntry(entry: ThoughtEntry, isEdit: boolean) {
    setOperationError(null);
    const fields = {
      trigger: entry.trigger,
      thought: entry.thought,
      emotion: entry.emotion,
      emotion_emoji: entry.emotionEmoji,
      intensity: entry.intensity,
      behavior: entry.behavior || null,
    };

    try {
      const table = supabase.from('thoughts');
      const query = isEdit
        ? table.update(fields).eq('id', entry.id).eq('user_id', userId)
        : table.insert({ ...fields, user_id: userId });

      const { data, error } = await query.select().single();
      if (error) throw error;

      const saved = mapToEntry(data);
      setEntries((prev) => isEdit
        ? prev.map((item) => item.id === saved.id ? saved : item)
        : [saved, ...prev]
      );
      return saved;
    } catch (error) {
      setOperationError('Не удалось сохранить запись. Попробуйте ещё раз.');
      throw error;
    }
  }

  async function deleteEntry(id: string) {
    setOperationError(null);
    try {
      const { error } = await supabase
        .from('thoughts')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) throw error;
      setEntries((prev) => prev.filter((entry) => entry.id !== id));
    } catch (error) {
      setOperationError('Не удалось удалить запись. Попробуйте ещё раз.');
      throw error;
    }
  }

  return { entries, loading, loadFailed, operationError, saveEntry, deleteEntry };
}
