import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, exportAllData, importAllData } from '../db.js';
import { formatDateKey } from '../utils/dateUtils.js';

export default function SettingsPage() {
  const fileInputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [importMode, setImportMode] = useState('merge');

  const mealCount = useLiveQuery(() => db.meals.count(), [], 0);
  const photoCount = useLiveQuery(() => db.photos.count(), [], 0);

  function showMessage(text, type = 'success') {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  }

  async function handleExport() {
    setBusy(true);
    try {
      const data = await exportAllData();
      const json = JSON.stringify(data);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `diet-backup-${formatDateKey(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showMessage('백업 파일을 다운로드했습니다.');
    } catch (err) {
      console.error(err);
      showMessage(`내보내기 실패: ${err.message}`, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function handleImportFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      importMode === 'replace' &&
      !confirm(
        '"덮어쓰기" 모드는 기존 모든 기록을 삭제한 뒤 가져옵니다. 계속할까요?'
      )
    ) {
      e.target.value = '';
      return;
    }
    setBusy(true);
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      await importAllData(payload, { mode: importMode });
      const count = (payload.meals || []).length;
      showMessage(`${count}개 기록을 불러왔습니다.`);
    } catch (err) {
      console.error(err);
      showMessage(`가져오기 실패: ${err.message}`, 'error');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  }

  async function handleClearAll() {
    if (
      !confirm(
        '모든 식단 기록과 사진이 삭제됩니다. 정말 진행할까요? (되돌릴 수 없습니다)'
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await db.transaction('rw', db.meals, db.photos, async () => {
        await db.meals.clear();
        await db.photos.clear();
      });
      showMessage('모든 기록을 삭제했습니다.');
    } catch (err) {
      console.error(err);
      showMessage(`삭제 실패: ${err.message}`, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pb-24">
      <header className="px-5 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">설정</h1>
        <p className="text-sm text-gray-500 mt-1">
          데이터 백업과 복원을 관리합니다
        </p>
      </header>

      <section className="px-5 space-y-3">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">저장된 데이터</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 rounded-xl p-3">
              <div className="text-xs text-emerald-700">식사 기록</div>
              <div className="text-2xl font-bold text-emerald-700 mt-0.5">
                {mealCount}
              </div>
            </div>
            <div className="bg-amber-50 rounded-xl p-3">
              <div className="text-xs text-amber-700">사진</div>
              <div className="text-2xl font-bold text-amber-700 mt-0.5">
                {photoCount}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-1">
            백업 (JSON 내보내기)
          </h2>
          <p className="text-xs text-gray-500 mb-3">
            모든 식사 기록과 사진을 하나의 파일로 저장합니다. 휴대폰을 바꾸거나
            데이터를 잃기 전에 주기적으로 내려받아두세요.
          </p>
          <button
            onClick={handleExport}
            disabled={busy || mealCount === 0}
            className="w-full px-4 py-2.5 rounded-xl bg-emerald-500 text-white font-medium hover:bg-emerald-600 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            JSON으로 내보내기
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-1">
            복원 (JSON 가져오기)
          </h2>
          <p className="text-xs text-gray-500 mb-3">
            백업 파일에서 식사 기록을 다시 불러옵니다.
          </p>
          <div className="flex gap-2 mb-3 text-xs">
            <label
              className={`flex-1 px-3 py-2 rounded-lg border cursor-pointer text-center transition ${
                importMode === 'merge'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-medium'
                  : 'border-gray-200 text-gray-600'
              }`}
            >
              <input
                type="radio"
                name="importMode"
                value="merge"
                checked={importMode === 'merge'}
                onChange={() => setImportMode('merge')}
                className="hidden"
              />
              병합 (기존에 추가)
            </label>
            <label
              className={`flex-1 px-3 py-2 rounded-lg border cursor-pointer text-center transition ${
                importMode === 'replace'
                  ? 'border-red-500 bg-red-50 text-red-700 font-medium'
                  : 'border-gray-200 text-gray-600'
              }`}
            >
              <input
                type="radio"
                name="importMode"
                value="replace"
                checked={importMode === 'replace'}
                onChange={() => setImportMode('replace')}
                className="hidden"
              />
              덮어쓰기 (기존 삭제)
            </label>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFileChange}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
            className="w-full px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition disabled:opacity-50"
          >
            JSON 파일 선택
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-red-100 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-red-700 mb-1">위험 영역</h2>
          <p className="text-xs text-gray-500 mb-3">
            저장된 모든 식단 기록을 삭제합니다. 미리 백업해두세요.
          </p>
          <button
            onClick={handleClearAll}
            disabled={busy || mealCount === 0}
            className="w-full px-4 py-2.5 rounded-xl bg-red-50 text-red-600 font-medium hover:bg-red-100 transition disabled:opacity-50 disabled:cursor-not-allowed border border-red-200"
          >
            모든 기록 삭제
          </button>
        </div>

        <div className="text-center py-4 text-xs text-gray-400">
          <div>식단 기록 앱 v0.1.0 (MVP)</div>
          <div className="mt-0.5">로컬 저장 · 로그인 불필요</div>
        </div>
      </section>

      {message && (
        <div
          className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium ${
            message.type === 'error'
              ? 'bg-red-500 text-white'
              : 'bg-gray-900 text-white'
          }`}
        >
          {message.text}
        </div>
      )}
    </div>
  );
}
