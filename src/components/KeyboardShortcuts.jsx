import { useEffect } from 'react';
import { useWorldStore } from '../store/worldStore.js';

export default function KeyboardShortcuts() {
  useEffect(() => {
    function handleKeyDown(e) {
      // Don't fire shortcuts when typing in input/textarea
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      const state = useWorldStore.getState();

      switch (e.key.toLowerCase()) {
        case 't':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            state.setShowTrending(!state.showTrending);
          }
          break;
        case 'n':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            state.setShowCreateModal(!state.showCreateModal);
          }
          break;
        case '/':
          e.preventDefault();
          state.setShowSearchPanel(!state.showSearchPanel);
          break;
        case 'escape':
          // Close any open panel
          if (state.showTrending) state.setShowTrending(false);
          else if (state.showSearchPanel) state.setShowSearchPanel(false);
          else if (state.showCreateModal) state.setShowCreateModal(false);
          else if (state.showSettings) state.setShowSettings(false);
          else if (state.showArchive) state.setShowArchive(false);
          else if (state.enlargedChat) state.setEnlargedChat(false);
          else if (state.selectedCampfireId) state.zoomOut();
          break;
        case 'r':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            state.hopToRandomFire();
          }
          break;
        case 'd':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            state.toggleDarkMode();
          }
          break;
        case 'e':
          if (!e.ctrlKey && !e.metaKey && state.selectedCampfireId) {
            e.preventDefault();
            state.setEnlargedChat(!state.enlargedChat);
          }
          break;
        default:
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return null;
}
