import { createContext, useContext } from "react";

export interface ToastApi {
  notify: (message: string) => void;
}

const noopToast: ToastApi = { notify: () => {} };

export const ToastContext = createContext<ToastApi>(noopToast);

export function useToast(): ToastApi {
  return useContext(ToastContext);
}
