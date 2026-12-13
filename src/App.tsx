import { useState } from 'react';
import type { ThoughtEntry } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { useSupabaseData } from '@/hooks/useSupabaseData';
import { Button } from '@/components/ui/button';
import EntryCard from '@/components/EntryCard';
import EntryForm from '@/components/EntryForm';
import EntryDetail from '@/components/EntryDetail';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import EmptyState from '@/components/EmptyState';
import AuthScreen from '@/components/AuthScreen';

type Screen = 'list' | 'create' | 'detail';

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <p style={{ color: '#5C6470' }}>Загрузка...</p>
    </div>
  );
}

function App() {
  const { userId, loading, isRecoveringPassword, callbackError, login, loginWithGoogle, signUp, logout, resetPassword, updatePassword } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!userId || isRecoveringPassword) {
    return (
      <AuthScreen
        key={isRecoveringPassword ? 'recovery' : 'auth'}
        initialError={callbackError}
        onLogin={async (email, password) => { await login(email, password); }}
        onGoogleLogin={loginWithGoogle}
        onSignUp={async (email, password) => { await signUp(email, password); }}
        onResetPassword={resetPassword}
        onUpdatePassword={isRecoveringPassword ? updatePassword : undefined}
      />
    );
  }
  return <Diary key={userId} userId={userId} logout={logout} />;
}

function Diary({ userId, logout }: { userId: string; logout: () => Promise<void> }) {
  const { entries, loading, loadFailed, operationError, saveEntry, deleteEntry } = useSupabaseData(userId);
  const [screen, setScreen] = useState<Screen>('list');
  const [selectedEntry, setSelectedEntry] = useState<ThoughtEntry | null>(null);
  const [detailMode, setDetailMode] = useState<'view' | 'edit'>('view');
  const [deleteModalEntry, setDeleteModalEntry] = useState<ThoughtEntry | null>(null);
  const [logoutFailed, setLogoutFailed] = useState(false);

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

  const handleSave = async (entry: ThoughtEntry) => {
    try {
      await saveEntry(entry, false);
      setScreen('list');
      setSelectedEntry(null);
    } catch {
      // Error already handled by useSupabaseData
    }
  };

  const handleSaveFromEdit = async (entry: ThoughtEntry) => {
    try {
      const saved = await saveEntry(entry, true);
      setSelectedEntry(saved);
      setDetailMode('view');
    } catch {
      // Error already handled by useSupabaseData
    }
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

  const handleDeleteConfirm = async () => {
    if (deleteModalEntry) {
      try {
        await deleteEntry(deleteModalEntry.id);
        setDeleteModalEntry(null);
        setSelectedEntry(null);
        setScreen('list');
      } catch {
        // Error already handled by useSupabaseData
      }
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalEntry(null);
  };

  const handleBackTo = () => {
    setScreen('list');
    setSelectedEntry(null);
  };

  if (loading) return <LoadingScreen />;

  return (
    <div className="min-h-screen relative">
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
              onClick={async () => {
                setLogoutFailed(false);
                try {
                  await logout();
                } catch {
                  setLogoutFailed(true);
                }
              }}
              className="btn-outline"
              style={{ fontSize: '13px', padding: '8px 14px' }}
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      {logoutFailed && <p role="alert" className="px-4">Не удалось выйти. Попробуйте ещё раз.</p>}
      {loadFailed && <p role="alert" className="px-4">Не удалось загрузить записи. Обновите страницу.</p>}
      {operationError && <p role="alert" className="px-4">{operationError}</p>}

      {screen === 'list' && !loadFailed && (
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
