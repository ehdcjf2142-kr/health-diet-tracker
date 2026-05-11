import { useEffect, useState } from 'react';
import { getPhotoBlob } from '../db.js';

export default function PhotoView({ photoBlobId, alt = '식사 사진', className = '' }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let revoked = false;
    let createdUrl = null;

    if (photoBlobId == null) {
      setUrl(null);
      return;
    }

    getPhotoBlob(photoBlobId).then((blob) => {
      if (revoked || !blob) return;
      createdUrl = URL.createObjectURL(blob);
      setUrl(createdUrl);
    });

    return () => {
      revoked = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [photoBlobId]);

  if (photoBlobId == null) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 text-gray-400 text-xs ${className}`}
      >
        사진 없음
      </div>
    );
  }

  if (!url) {
    return <div className={`bg-gray-100 animate-pulse ${className}`} />;
  }

  return <img src={url} alt={alt} className={className} loading="lazy" />;
}
