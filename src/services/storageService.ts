import { InspectionSession, InspectionMetadata, InspectionItem, ItemResponse } from '../types/inspection';
import { DEFAULT_METADATA, DEFAULT_CHECKLIST_ITEMS } from '../data/defaultChecklist';

const STORAGE_KEY_CURRENT = 'worq_current_inspection_v1';
const STORAGE_KEY_HISTORY = 'worq_inspection_history_v1';
const STORAGE_KEY_CUSTOM_TEMPLATE = 'worq_custom_template_v1';

export class StorageService {
  /**
   * Load current active session or create new initial draft
   */
  static getCurrentSession(): InspectionSession {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CURRENT);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.metadata && parsed.items) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse current inspection from storage', e);
    }

    // Default template or custom imported template
    const items = this.getCustomTemplate() || DEFAULT_CHECKLIST_ITEMS;
    return {
      metadata: { ...DEFAULT_METADATA },
      items,
      responses: {},
      isCompleted: false,
      createdAt: new Date().toISOString(),
      lastSavedAt: new Date().toISOString()
    };
  }

  /**
   * Save session state to localStorage
   */
  static saveCurrentSession(session: InspectionSession): void {
    try {
      const updatedSession: InspectionSession = {
        ...session,
        lastSavedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(updatedSession));
    } catch (e) {
      console.error('Error saving current session', e);
    }
  }

  /**
   * Save custom template loaded from Excel
   */
  static saveCustomTemplate(items: InspectionItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEY_CUSTOM_TEMPLATE, JSON.stringify(items));
    } catch (e) {
      console.error('Error saving custom template', e);
    }
  }

  /**
   * Get stored custom template if available
   */
  static getCustomTemplate(): InspectionItem[] | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CUSTOM_TEMPLATE);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to parse custom template', e);
    }
    return null;
  }

  /**
   * Clear active inspection session
   */
  static resetCurrentSession(newItems?: InspectionItem[], keepMetadata: boolean = false): InspectionSession {
    const current = this.getCurrentSession();
    const itemsToUse = newItems || this.getCustomTemplate() || DEFAULT_CHECKLIST_ITEMS;
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    const currentTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const newMetadata: InspectionMetadata = keepMetadata ? {
      ...current.metadata,
      id: 'INS-' + Date.now(),
      fecha: currentDate,
      hora: currentTime,
    } : {
      ...DEFAULT_METADATA,
      id: 'INS-' + Date.now(),
      fecha: currentDate,
      hora: currentTime,
    };

    const newSession: InspectionSession = {
      metadata: newMetadata,
      items: itemsToUse,
      responses: {},
      isCompleted: false,
      createdAt: new Date().toISOString(),
      lastSavedAt: new Date().toISOString()
    };

    this.saveCurrentSession(newSession);
    return newSession;
  }

  /**
   * Save completed inspection to history log
   */
  static archiveSession(session: InspectionSession): void {
    try {
      const historyStr = localStorage.getItem(STORAGE_KEY_HISTORY);
      const history: InspectionSession[] = historyStr ? JSON.parse(historyStr) : [];
      
      // Replace if existing ID or add to list
      const index = history.findIndex(h => h.metadata.id === session.metadata.id);
      if (index >= 0) {
        history[index] = session;
      } else {
        history.unshift(session);
      }

      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history.slice(0, 50))); // Keep last 50
    } catch (e) {
      console.error('Error archiving session', e);
    }
  }

  /**
   * Get history of completed inspections
   */
  static getHistory(): InspectionSession[] {
    try {
      const historyStr = localStorage.getItem(STORAGE_KEY_HISTORY);
      return historyStr ? JSON.parse(historyStr) : [];
    } catch (e) {
      return [];
    }
  }
}
