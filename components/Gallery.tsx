import type { Photo } from "@/hooks/useGallery";
import GalleryPhoto from "./GalleryPhoto";

interface Props {
  photos: Photo[];
  onClose: () => void;
  spooky?: boolean;
}

export default function Gallery({ photos, onClose, spooky }: Props) {
  return (
    <div
      className={`pointer-events-auto fixed inset-0 z-20 overflow-y-auto p-4 ${
        spooky ? "bg-zinc-950 text-zinc-200" : "bg-white text-zinc-900"
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm">Photos ({photos.length} of 8)</span>
        <button type="button" onClick={onClose} className="rounded-full border border-current px-4 py-1 text-sm">
          Close
        </button>
      </div>
      {photos.length === 0 ? (
        <p className="text-sm opacity-70">No photos yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {photos.map((p) => (
            <GalleryPhoto key={p.id} photo={p} />
          ))}
        </div>
      )}
    </div>
  );
}
