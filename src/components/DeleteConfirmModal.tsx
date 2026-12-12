import type { ThoughtEntry } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface DeleteConfirmModalProps {
  entry: ThoughtEntry;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteConfirmModal({ entry, onConfirm, onCancel }: DeleteConfirmModalProps) {
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle style={{ color: '#181A1F' }}>Удалить запись?</DialogTitle>
        </DialogHeader>
        <DialogDescription style={{ color: '#5C6470' }}>
          <span className="mb-2 block">
            «{entry.thought.slice(0, 80)}{entry.thought.length > 80 ? '…' : ''}»
          </span>
          <span className="text-xs" style={{ opacity: 0.6 }}>Это действие нельзя отменить.</span>
        </DialogDescription>
        {/* ✅ Change 4: Cancel left, Delete right */}
        <DialogFooter showCloseButton={false}>
          <Button variant="outline" onClick={onCancel} className="btn-outline">
            Отмена
          </Button>
          <Button variant="destructive" onClick={onConfirm} className="btn-destructive">
            Удалить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
