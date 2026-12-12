import { useState, useEffect } from 'react';
import type { ThoughtEntry } from '@/types';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import EntryCard from '@/components/EntryCard';
import EntryForm from '@/components/EntryForm';
import EntryDetail from '@/components/EntryDetail';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import EmptyState from '@/components/EmptyState';
import AuthScreen from '@/components/AuthScreen';

type Screen = 'auth' | 'list' | 'create' | 'detail';

function App() {
  const { storedValue: entries, setValue: setEntries } = useLocalStorage<ThoughtEntry[]>(
    'cbt-diary-entries',
    []
  );
  const { isLoggedIn, login, logout } = useAuth();

  const [screen, setScreen] = useState<Screen>('auth');
  const [selectedEntry, setSelectedEntry] = useState<ThoughtEntry | null>(null);
  const [detailMode, setDetailMode] = useState<'view' | 'edit'>('view');
  const [deleteModalEntry, setDeleteModalEntry] = useState<ThoughtEntry | null>(null);

  // ✅ Sync screen with auth state — fixes blank-screen bug after login/logout
  useEffect(() => {
    if (isLoggedIn) {
      setScreen('list');
    } else {
      setScreen('auth');
      setSelectedEntry(null);
    }
  }, [isLoggedIn]);

  const sortedEntries = [...entries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleNewEntry = () => {
    setSelectedEntry(null);
    setDetailMode('view');
    setScreen('create');
  };

  const handleCardClick = (entry: ThoughtEntry) => {
    setSelectedEntry(entry);
    setDetailMode('view');
    setScreen('detail');
  };

  const handleSave = (entry: ThoughtEntry) => {
    if (selectedEntry && selectedEntry.id === entry.id) {
      setEntries((prev) => prev.map((e) => (e.id === entry.id ? entry : e)));
    } else {
      setEntries((prev) => [entry, ...prev]);
    }
    setScreen('list');
    setSelectedEntry(null);
  };

  const handleSaveFromEdit = (entry: ThoughtEntry) => {
    setEntries((prev) => prev.map((e) => (e.id === entry.id ? entry : e)));
    setSelectedEntry(entry);
    setDetailMode('view');
  };

  const handleCancelFromEdit = () => {
    setDetailMode('view');
  };

  const handleEdit = () => {
    setDetailMode('edit');
  };

  const handleCancelEdit = () => {
    setDetailMode('view');
  };

  const handleDeleteRequest = () => {
    if (selectedEntry) {
      setDeleteModalEntry(selectedEntry);
    }
  };

  const handleDeleteConfirm = () => {
    if (deleteModalEntry) {
      setEntries((prev) => prev.filter((e) => e.id !== deleteModalEntry.id));
      setDeleteModalEntry(null);
      setSelectedEntry(null);
      setScreen('list');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalEntry(null);
  };

  const handleBackTo = () => {
    setScreen('list');
    setSelectedEntry(null);
  };

  // ─── Render ──────────────────────────────────────────────────

  return (
    <div className="min-h-screen relative">
      {/* Header — only visible when not on auth screen */}
      {screen !== 'auth' && (
        <header className="px-4 py-3" style={{ background: 'transparent' }}>
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold" style={{ color: '#181A1F', fontSize: '28px', fontWeight: 700 }}>
              Дневник автоматических мыслей
            </h1>
            <div className="flex items-center gap-3">
              {screen === 'list' && entries.length > 0 && (
                <Button
                  onClick={handleNewEntry}
                  className="btn-primary"
                  style={{ backgroundColor: '#181A1F', color: '#FFFFFF' }}
                >
                  + Новая запись
                </Button>
              )}
              <button
                onClick={() => {
                  logout();
                  setSelectedEntry(null);
                }}
                className="btn-outline"
                style={{ fontSize: '13px', padding: '8px 14px' }}
              >
                Выйти
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Screen content */}
      {screen === 'auth' && <AuthScreen onLogin={login} />}

      {screen === 'list' && (
        <div className="px-4 py-3">
          {sortedEntries.length === 0 ? (
            <EmptyState onNewEntry={handleNewEntry} />
          ) : (
            sortedEntries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} onClick={handleCardClick} />
            ))
          )}
        </div>
      )}

      {screen === 'create' && (
        <div className="px-4 py-3">
          <EntryForm onSave={handleSave} onCancel={handleBackTo} />
        </div>
      )}

      {screen === 'detail' && selectedEntry && (
        <div className="px-4 py-3">
          {detailMode === 'edit' ? (
            <EntryForm
              initialEntry={selectedEntry}
              onSave={handleSaveFromEdit}
              onCancel={handleCancelFromEdit}
            />
          ) : (
            <EntryDetail
              entry={selectedEntry}
              mode={detailMode}
              onEdit={handleEdit}
              onDelete={handleDeleteRequest}
              onCancelEdit={handleCancelEdit}
              onBack={handleBackTo}
              onSave={handleSave}
            />
          )}
        </div>
      )}

      {deleteModalEntry && (
        <DeleteConfirmModal
          entry={deleteModalEntry}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </div>
  );
}

export default App;
