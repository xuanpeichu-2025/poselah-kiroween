import type { Photo } from "@/hooks/useGallery";

function save(photo: Photo) {
  const ua = navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua);
  if (iOS || !("download" in HTMLAnchorElement.prototype)) {
    // Fallback: open the image so it can be long-pressed and saved.
    window.open(photo.url, "_blank");
    return;
  }
  const a = document.createElement("a");
  a.href = photo.url;
  a.download = `poselah-${photo.id}.jpg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function GalleryPhoto({ photo }: { photo: Photo }) {
  return (
    <div className="flex flex-col gap-1">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.url} alt="Captured photo" className="aspect-[3/4] w-full rounded object-cover" />
      <button
        type="button"
        onClick={() => save(photo)}
        className="rounded-full border border-current px-3 py-1 text-xs"
      >
        Save
      </button>
    </div>
  );
}
