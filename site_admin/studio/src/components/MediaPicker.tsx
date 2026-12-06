import type { MediaItem } from '../types';
import { Modal } from './Dialogs';
import { MediaLibraryWorkspace } from './MediaLibraryWorkspace';

// EA_MEDIA_UI_V1: the image/video picker shares the styled library interface.
interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: MediaItem[];
  onSelect: (item: MediaItem) => void;
  onUpload?: (file: File, alt: string) => Promise<MediaItem | void>;
  busy?: boolean;
  title?: string;
  kind?: 'image' | 'video';
}

export function MediaPicker({ open, onOpenChange, items, onSelect, onUpload,
  busy = false, title, kind = 'image' }: Props) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} wide
      title={title ?? (kind === 'video' ? 'انتخاب ویدئو' : 'انتخاب تصویر')}
      description="رسانه موردنظر را پیدا کنید یا فایل جدیدی بارگذاری کنید.">
      <MediaLibraryWorkspace mode="select" kind={kind} items={items}
        onUpload={onUpload} busy={busy} onSelect={(item) => { onSelect(item); onOpenChange(false); }} />
    </Modal>
  );
}
