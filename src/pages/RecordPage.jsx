import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db.js';
import {
  startOfDay,
  endOfDay,
  formatDateKorean,
} from '../utils/dateUtils.js';
import MealCard from '../components/MealCard.jsx';
import MealForm from '../components/MealForm.jsx';

export default function RecordPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [now] = useState(() => new Date());

  const dayStart = useMemo(() => startOfDay(now).toISOString(), [now]);
  const dayEnd = useMemo(() => endOfDay(now).toISOString(), [now]);

  const meals = useLiveQuery(
    () =>
      db.meals
        .where('eatenAt')
        .between(dayStart, dayEnd, true, true)
        .reverse()
        .sortBy('eatenAt'),
    [dayStart, dayEnd],
    []
  );

  const totalCalories = useMemo(
    () => (meals || []).reduce((sum, m) => sum + (Number(m.calories) || 0), 0),
    [meals]
  );

  const list = meals || [];

  return (
    <div className="pb-24">
      <header className="px-5 pt-6 pb-4">
        <p className="text-sm text-gray-500">{formatDateKorean(now)}</p>
        <h1 className="text-2xl font-bold text-gray-900 mt-1">오늘의 식단</h1>
        <div className="mt-4 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-2xl p-5 shadow-sm">
          <div className="text-sm font-medium opacity-90">오늘 섭취 칼로리</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-4xl font-bold">{totalCalories.toLocaleString()}</span>
            <span className="text-base opacity-90">kcal</span>
          </div>
          <div className="text-xs opacity-80 mt-1.5">
            {list.length === 0
              ? '아직 기록이 없어요'
              : `총 ${list.length}회 식사 기록`}
          </div>
        </div>
      </header>

      <section className="px-5">
        {list.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">🍽️</div>
            <p className="text-gray-500 text-sm">
              아래 + 버튼을 눌러 첫 식사를 기록해보세요
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((meal) => (
              <MealCard key={meal.id} meal={meal} />
            ))}
          </div>
        )}
      </section>

      <button
        onClick={() => setFormOpen(true)}
        className="fixed right-5 bottom-20 z-30 w-14 h-14 rounded-full bg-emerald-500 text-white text-3xl shadow-lg hover:bg-emerald-600 active:scale-95 transition flex items-center justify-center"
        aria-label="새 식사 기록"
      >
        +
      </button>

      <MealForm open={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  );
}
