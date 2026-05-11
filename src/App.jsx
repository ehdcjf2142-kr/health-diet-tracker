import { useState } from 'react';
import BottomNav from './components/BottomNav.jsx';
import RecordPage from './pages/RecordPage.jsx';
import StatsPage from './pages/StatsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('record');

  return (
    <div className="min-h-full max-w-md mx-auto bg-gray-50">
      {activeTab === 'record' && <RecordPage />}
      {activeTab === 'stats' && <StatsPage />}
      {activeTab === 'settings' && <SettingsPage />}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
