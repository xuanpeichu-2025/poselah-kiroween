"use client";
import { useCallback, useRef, useState } from "react";

export const GALLERY_MAX = 8;

export interface Photo {
  id: number;
  url: string;
}

export function useGallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const list = useRef<Photo[]>([]);
  const nextId = useRef(1);
  const add = useCallback((url: string) => {
    const next = [{ id: nextId.current++, url }, ...list.current];
    for (const old of next.slice(GALLERY_MAX)) URL.revokeObjectURL(old.url);
    list.current = next.slice(0, GALLERY_MAX);
    setPhotos(list.current);
  }, []);
  return { photos, add };
}
