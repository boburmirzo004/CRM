import { createContext, useContext, useState } from 'react';

type Workspace = 'clinic' | 'education';
type UserRole = 'admin' | 'doctor' | 'patient' | 'teacher' | 'student' | 'parent';

interface Toast {
  id: number;
  title: string;
  desc: string;
  type?: 'success' | 'error' | 'info';
}

interface AppContextType {
  workspace: Workspace;
  setWorkspace: (w: Workspace) => void;
  role: UserRole;
  setRole: (r: UserRole) => void;
  balance: number;
  setBalance: (b: number) => void;
  activeTab: string;
  setActiveTab: (t: string) => void;
  activeChatRecipient: string | null;
  setActiveChatRecipient: (r: string | null) => void;
  
  toasts: Toast[];
  addToast: (title: string, desc: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: number) => void;
  
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspace] = useState<Workspace>('clinic');
  const [role, setRole] = useState<UserRole>('admin');
  const [balance, setBalance] = useState<number>(1250.00); // initial balance
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [activeChatRecipient, setActiveChatRecipient] = useState<string | null>(null);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [cmdOpen, setCmdOpen] = useState(false);

  const addToast = (title: string, desc: string, type: 'success'|'error'|'info' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, desc, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: number) => setToasts(prev => prev.filter(t => t.id !== id));

  return (
    <AppContext.Provider value={{ 
      workspace, setWorkspace, 
      role, setRole,
      balance, setBalance,
      activeTab, setActiveTab,
      activeChatRecipient, setActiveChatRecipient,
      toasts, addToast, removeToast, 
      cmdOpen, setCmdOpen 
    }}>
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
