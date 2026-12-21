import React, { useEffect, useState } from 'react';
import apiClient from '@/api/client';

// One preview per file for the whole visit, so scrolling a folder back and
// forth never asks Drive twice.
const thumbs = new Map();

/** A Drive file's own preview picture, with the caller's icon until it arrives. */
export default function DriveThumb({ file, className = '', fallback = null }) {
  const [src, setSrc] = useState(() => thumbs.get(file.id) || '');

  useEffect(() => {
    if (!file.hasThumb) return undefined;
    if (thumbs.has(file.id)) {
      setSrc(thumbs.get(file.id));
      return undefined;
    }
    let active = true;
    apiClient.drive.getThumb(file.id)
      .then((res) => {
        const thumb = res?.thumb || '';
        thumbs.set(file.id, thumb);
        if (active) setSrc(thumb);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [file.id, file.hasThumb]);

  if (!src) return fallback;
  return <img src={src} alt="" className={className} />;
}