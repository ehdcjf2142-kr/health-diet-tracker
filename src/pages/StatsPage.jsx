import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { db } from '../db.js';
import {
  startOfDay,
  endOfDay,
  addDays,
  formatDateKey,
  formatDateKorean,
  formatTimeKorean,
} from '../utils/dateUtils.js';
import PhotoView from '../components/PhotoView.jsx';

export default function StatsPage() {
  const [selectedDate, setSelectedDate] = useState(() => formatDateKey(new Date()));

  const today = useMemo(() => new Date(), []);
  const sevenStart = useMemo(
    () => startOfDay(addDays(today, -6)).toISOString(),
    [today]
  );
  const sevenEnd = useMemo(() => endOfDay(today).toISOString(), [today]);

  const recent = useLiveQuery(
    () =>
      db.meals
        .where('eatenAt')
        .between(sevenStart, sevenEnd, true, true)
        .toArray(),
    [sevenStart, sevenEnd],
    []
  );

  const dayStart = useMemo(
    () => startOfDay(new Date(selectedDate)).toISOString(),
    [selectedDate]
  );
  const dayEnd = useMemo(
    () => endOfDay(new Date(selectedDate)).toISOString(),
    [selectedDate]
  );

  const dayMeals = useLiveQuery(
    () =>
      db.meals
        .where('eatenAt')
        .between(dayStart, dayEnd, true, true)
        .reverse()
        .sortBy('eatenAt'),
    [dayStart, dayEnd],
    []
  );

  const chartData = useMemo(() => {
    const buckets = {};
    for (let i = 6; i >= 0; i--) {
      const d = addDays(today, -i);
      const key = formatDateKey(d);
      buckets[key] = {
        date: key,
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        kcal: 0,
      };
    }
    for (const m of recent || []) {
      const key = formatDateKey(new Date(m.eatenAt));
      if (buckets[key]) buckets[key].kcal += Number(m.calories) || 0;
    }
    return Object.values(buckets);
  }, [recent, today]);

  const total7days = useMemo(
    () => chartData.reduce((s, d) => s + d.kcal, 0),
    [chartData]
  );
  const avg7days = useMemo(() => {
    const nonzero = chartData.filter((d) => d.kcal > 0).length;
    return nonzero > 0 ? Math.round(total7days / nonzero) : 0;
  }, [chartData, total7days]);

  const dayTotal = useMemo(
    () => (dayMeals || []).reduce((s, m) => s + (Number(m.calories) || 0), 0),
    [dayMeals]
  );

  return (
    <div className="pb-24">
      <header className="px-5 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">통계</h1>
        <p className="text-sm text-gray-500 mt-1">최근 7일 섭취 추이</p>
      </header>

      <section className="px-5 mb-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <div className="text-xs text-gray-500">7일 평균 (기록한 날 기준)</div>
              <div className="text-2xl font-bold text-emerald-600 mt-0.5">
                {avg7days.toLocaleString()}{' '}
                <span className="text-sm font-medium text-gray-500">kcal</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">7일 합계</div>
              <div className="text-base font-semibold text-gray-700 mt-0.5">
                {total7days.toLocaleString()} kcal
              </div>
            </div>
          </div>
          <div className="h-44 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#6b7280' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#6b7280' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e5e7eb',
                    fontSize: 12,
                  }}
                  formatter={(v) => [`${Number(v).toLocaleString()} kcal`, '섭취']}
                  labelFormatter={(l) => `${l}`}
                />
                <Bar dataKey="kcal" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="px-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900">날짜별 기록</h2>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-sm px-3 py-1.5 rounded-lg border border-gray-200 bg-white"
          />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-baseline justify-between border-b border-gray-100 pb-3 mb-3">
            <div className="text-sm text-gray-600">
              {formatDateKorean(new Date(selectedDate))}
            </div>
            <div className="text-emerald-600 font-bold">
              {dayTotal.toLocaleString()}{' '}
              <span className="text-xs text-gray-500 font-normal">kcal</span>
            </div>
          </div>
          {(dayMeals || []).length === 0 ? (
            <div className="text-center py-6 text-sm text-gray-400">
              이 날짜에 기록이 없습니다
            </div>
          ) : (
            <ul className="space-y-2.5">
              {dayMeals.map((m) => (
                <li key={m.id} className="flex items-center gap-3">
                  <PhotoView
                    photoBlobId={m.photoBlobId}
                    alt={m.name}
                    className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900 truncate">
                      {m.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatTimeKorean(m.eatenAt)}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-gray-700">
                    {m.calories} kcal
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
