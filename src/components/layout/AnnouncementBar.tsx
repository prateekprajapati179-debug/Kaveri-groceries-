import { X } from 'lucide-react';

interface AnnouncementBarProps {
  text: string;
  onDismiss: () => void;
}

export function AnnouncementBar({ text, onDismiss }: AnnouncementBarProps) {
  return (
    <div className="relative bg-[#064E3B] text-[#FBF8F1]">
      <div className="mx-auto flex max-w-7xl items-center justify-center px-10 py-2 text-center text-xs font-medium tracking-wide">
        <p className="truncate">{text}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss announcement"
          className="absolute right-2.5 inline-flex h-7 w-7 items-center justify-center rounded text-[#FBF8F1]/80 transition-colors hover:bg-white/10 hover:text-white sm:right-4"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
