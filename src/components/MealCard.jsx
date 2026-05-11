import { useState } from 'react';
import PhotoView from './PhotoView.jsx';
import { deleteMeal } from '../db.js';
import { formatTimeKorean } from '../utils/dateUtils.js';

export default function MealCard({ meal }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteMeal(meal.id);
    } catch (err) {
      console.error(err);
      alert('삭제 중 오류가 발생했습니다.');
    } finally {
      setDeleting(false);
      setConfirming(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex">
        <PhotoView
          photoBlobId={meal.photoBlobId}
          alt={meal.name}
          className="w-24 h-24 sm:w-28 sm:h-28 object-cover flex-shrink-0"
        />
        <div className="flex-1 px-3.5 py-3 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">{meal.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {formatTimeKorean(meal.eatenAt)}
              </p>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-emerald-600 font-bold">{meal.calories}</div>
              <div className="text-[10px] text-gray-400 -mt-0.5">kcal</div>
            </div>
          </div>
          {meal.memo && (
            <p className="text-xs text-gray-600 mt-1.5 line-clamp-2">{meal.memo}</p>
          )}
          <div className="mt-2 flex justify-end">
            {confirming ? (
              <div className="flex gap-1.5">
                <button
                  onClick={() => setConfirming(false)}
                  className="text-xs px-2.5 py-1 rounded-md bg-gray-100 text-gray-700"
                >
                  취소
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="text-xs px-2.5 py-1 rounded-md bg-red-500 text-white disabled:opacity-60"
                >
                  {deleting ? '삭제중' : '삭제 확인'}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirming(true)}
                className="text-xs text-gray-400 hover:text-red-500 transition"
              >
                삭제
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
