import Dexie from 'dexie';

export const db = new Dexie('HealthDietTrackerDB');

db.version(1).stores({
  meals: '++id, eatenAt, name, calories, photoBlobId',
  photos: '++id',
});

export async function addMeal({ name, calories, eatenAt, memo, photoBlob }) {
  return db.transaction('rw', db.meals, db.photos, async () => {
    let photoBlobId = null;
    if (photoBlob) {
      photoBlobId = await db.photos.add({ blob: photoBlob });
    }
    return db.meals.add({
      name: (name || '').trim(),
      calories: Number(calories) || 0,
      eatenAt: eatenAt instanceof Date ? eatenAt.toISOString() : eatenAt,
      memo: (memo || '').trim() || null,
      photoBlobId,
      createdAt: new Date().toISOString(),
    });
  });
}

export async function deleteMeal(id) {
  return db.transaction('rw', db.meals, db.photos, async () => {
    const meal = await db.meals.get(id);
    if (!meal) return;
    if (meal.photoBlobId != null) {
      await db.photos.delete(meal.photoBlobId);
    }
    await db.meals.delete(id);
  });
}

export async function getPhotoBlob(photoBlobId) {
  if (photoBlobId == null) return null;
  const row = await db.photos.get(photoBlobId);
  return row?.blob ?? null;
}

export async function getMealsBetween(startISO, endISO) {
  return db.meals
    .where('eatenAt')
    .between(startISO, endISO, true, false)
    .reverse()
    .sortBy('eatenAt');
}

export async function exportAllData() {
  const meals = await db.meals.toArray();
  const photos = await db.photos.toArray();
  const photosSerialized = await Promise.all(
    photos.map(async (p) => ({
      id: p.id,
      mime: p.blob?.type || 'image/jpeg',
      base64: await blobToBase64(p.blob),
    }))
  );
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    meals,
    photos: photosSerialized,
  };
}

export async function importAllData(payload, { mode = 'merge' } = {}) {
  if (!payload || !Array.isArray(payload.meals)) {
    throw new Error('잘못된 백업 파일 형식입니다.');
  }
  return db.transaction('rw', db.meals, db.photos, async () => {
    if (mode === 'replace') {
      await db.meals.clear();
      await db.photos.clear();
    }
    const oldToNewPhotoId = new Map();
    for (const p of payload.photos || []) {
      const blob = base64ToBlob(p.base64, p.mime || 'image/jpeg');
      const newId = await db.photos.add({ blob });
      oldToNewPhotoId.set(p.id, newId);
    }
    for (const m of payload.meals) {
      const { id, photoBlobId, ...rest } = m;
      await db.meals.add({
        ...rest,
        photoBlobId:
          photoBlobId != null && oldToNewPhotoId.has(photoBlobId)
            ? oldToNewPhotoId.get(photoBlobId)
            : null,
      });
    }
  });
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    if (!blob) return resolve(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result || '';
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64, mime) {
  if (!base64) return null;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}
