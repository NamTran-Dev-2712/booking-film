// TrailerModal.tsx
import { useEffect } from 'react';

type Props = {
  open: boolean;
  onClose: () => void;
  video: string;
  autoplay?: 0 | 1;
};

function getYouTubeId(urlOrId: string) {
  const re = /(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/i;
  const m = urlOrId.match(re);
  return m ? m[1] : urlOrId;
}

export default function TrailerModal({ open, onClose, video, autoplay = 1 }: Props) {
  const id = getYouTubeId(video);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/95 p-4"
      onClick={onClose}
    >
      <div className="relative w-full max-w-5xl aspect-video" onClick={e => e.stopPropagation()}>
        {/* iFrame YouTube */}
        <iframe
          className="absolute inset-0 w-full h-full rounded-lg"
          src={`https://www.youtube.com/embed/${id}?autoplay=${autoplay}&rel=1`}
          title="Trailer"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    </div>
  );
}
