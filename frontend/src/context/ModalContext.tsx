import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Modal from "../components/Modal";

// 1. Type the modal state
type ModalType = "info" | "error";

interface ModalState {
  isOpen: boolean;
  type: ModalType;
  title: string;
  message: string;
}

// 2. Type the context value (actions exposed to consumers)
interface ModalContextType {
  showInfo: (message: string, title?: string) => void;
  showError: (message: string, title?: string) => void;
  closeModal: () => void;
}

// 3. Pass the type to createContext
const modalContext = createContext<ModalContextType | null>(null);

interface ModalProviderProps {
  children: ReactNode;
}

const ModalContext = ({ children }: ModalProviderProps) => {
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
  });

  const showError = useCallback((message: string, title: string = "Error") => {
    setModal({ isOpen: true, type: "error", message, title });
  }, []);

  const showInfo = useCallback((message: string, title: string = "Info") => {
    setModal({ isOpen: true, type: "info", message, title });
  }, []);

  const closeModal = useCallback(() => {
    setModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  // 4. Type actions directly with ModalContextType (not ProviderProps<object>)
  const actions: ModalContextType = useMemo(
    () => ({ showInfo, showError, closeModal }),
    [showError, showInfo, closeModal]
  );

  return (
    <modalContext.Provider value={actions}>
      {children}
      <Modal {...modal} onClose={closeModal} />
    </modalContext.Provider>
  );
};

export default ModalContext;

export const useModal = (): ModalContextType => {
  const context = useContext(modalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalContext provider");
  }
  return context;
};
