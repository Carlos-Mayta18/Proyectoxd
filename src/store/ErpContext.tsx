import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { applyThemeToDocument } from '../lib/theme';
import type { ErpState } from '../types/erp';
import { erpReducer, type ErpAction } from './erpReducer';
import { loadPersistedState, savePersistedState } from './storage';

export type AppMode = 'erp' | 'cms';
export type CmsSection = 'branding' | 'modules' | 'fields' | 'dashboard' | 'presets';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

interface ErpContextValue {
  state: ErpState;
  dispatch: Dispatch<ErpAction>;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  activeModuleId: string;
  setActiveModuleId: (id: string) => void;
  cmsSection: CmsSection;
  setCmsSection: (section: CmsSection) => void;
  notify: (message: string, tone?: ToastItem['tone']) => void;
}

interface ToastContextValue {
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);
const ToastContext = createContext<ToastContextValue>({
  toasts: [],
  dismissToast: () => {},
});

export function ErpProvider({
  children,
  initialState,
}: {
  children: ReactNode;
  initialState?: ErpState;
}) {
  const [state, dispatch] = useReducer(
    erpReducer,
    initialState,
    (provided) => provided ?? loadPersistedState(),
  );
  const [mode, setMode] = useState<AppMode>('erp');
  const [activeModuleId, setActiveModuleId] = useState<string>('dashboard');
  const [cmsSection, setCmsSection] = useState<CmsSection>('branding');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Debounced persistence so rapid color picker / input edits stay 60fps
  useEffect(() => {
    if (initialState) return;
    const timer = window.setTimeout(() => {
      savePersistedState(state);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [state, initialState]);

  useEffect(() => {
    applyThemeToDocument(state.config.branding);
  }, [state.config.branding]);

  // Auto-fallback when the currently open module is disabled or deleted
  useEffect(() => {
    const enabledModules = [...state.config.modules]
      .filter((m) => m.enabled)
      .sort((a, b) => a.order - b.order);
    if (
      enabledModules.length > 0 &&
      !enabledModules.some((m) => m.id === activeModuleId)
    ) {
      setActiveModuleId(enabledModules[0].id);
    }
  }, [state.config.modules, activeModuleId]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message: string, tone: ToastItem['tone'] = 'success') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Note: toasts intentionally excluded from ErpContext so toast updates never re-render ERP views
  const erpValue = useMemo(
    () => ({
      state,
      dispatch,
      mode,
      setMode,
      activeModuleId,
      setActiveModuleId,
      cmsSection,
      setCmsSection,
      notify,
    }),
    [state, mode, activeModuleId, cmsSection, notify],
  );

  const toastValue = useMemo(
    () => ({ toasts, dismissToast }),
    [toasts, dismissToast],
  );

  return (
    <ErpContext.Provider value={erpValue}>
      <ToastContext.Provider value={toastValue}>{children}</ToastContext.Provider>
    </ErpContext.Provider>
  );
}

export function useErp(): ErpContextValue {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpProvider');
  return ctx;
}

export function useToasts(): ToastContextValue {
  return useContext(ToastContext);
}
