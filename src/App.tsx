import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useCalendarData } from './hooks/useCalendarData';
import { useUserPreferences } from './hooks/useLocalState';
import { ViewRoute } from './types/calendar';
import { LandingPage } from './components/LandingPage';
import { CalendarWorkspace } from './components/CalendarWorkspace';
import { NamePromptModal } from './components/NamePromptModal';

export default function App() {
  const {
    months,
    isSyncing,
    syncMessage,
    lastSyncedAt,
    syncFromApi,
    clearSyncMessage,
  } = useCalendarData();

  const {
    userName,
    setUserName,
    favorites,
    toggleFavorite,
    events,
    addEvent,
    removeEvent,
    lang,
    setLang,
    themeMode,
    setThemeMode,
    accent,
    setAccent,
  } = useUserPreferences();

  // If username exists in localStorage, route directly to calendar page; otherwise show landing hero page
  const [route, setRoute] = useState<ViewRoute>(() => (userName ? 'calendar' : 'landing'));
  const [nameModalOpen, setNameModalOpen] = useState(false);

  const handleToggleMode = () => {
    setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
  };

  const handleAccessCalendar = () => {
    if (userName.trim()) {
      setRoute('calendar');
    } else {
      setNameModalOpen(true);
    }
  };

  const handleConfirmName = (name: string) => {
    setUserName(name);
    setNameModalOpen(false);
    setRoute('calendar');
  };

  const handleSignOut = () => {
    setUserName('');
    setRoute('landing');
  };

  const activeView = route === 'landing' || !userName ? 'landing' : 'calendar';

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {activeView === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            <LandingPage
              months={months}
              userName={userName}
              lang={lang}
              onChangeLang={setLang}
              themeMode={themeMode}
              onToggleMode={handleToggleMode}
              accent={accent}
              onSelectAccent={setAccent}
              onAccessCalendar={handleAccessCalendar}
            />
          </motion.div>
        ) : (
          <motion.div
            key="calendar"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <CalendarWorkspace
              months={months}
              userName={userName}
              onEditName={() => setNameModalOpen(true)}
              onGoHome={() => setRoute('landing')}
              onSignOut={handleSignOut}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              events={events}
              onAddEvent={addEvent}
              onRemoveEvent={removeEvent}
              lang={lang}
              onChangeLang={setLang}
              themeMode={themeMode}
              onToggleMode={handleToggleMode}
              accent={accent}
              onSelectAccent={setAccent}
              isSyncing={isSyncing}
              syncMessage={syncMessage}
              lastSyncedAt={lastSyncedAt}
              onSync={() => syncFromApi(false)}
              onClearSyncMessage={clearSyncMessage}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <NamePromptModal
        isOpen={nameModalOpen}
        initialName={userName}
        lang={lang}
        accent={accent}
        onClose={() => setNameModalOpen(false)}
        onConfirm={handleConfirmName}
      />
    </MotionConfig>
  );
}
