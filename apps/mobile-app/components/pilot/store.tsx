import Storage from 'expo-sqlite/kv-store';
import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  type PropsWithChildren,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { Alert } from 'react-native';
import { newWallet, parseWallet, type Wallet } from '@/lib/pilot/wallet';

type Context = { wallet: Wallet; update: Dispatch<SetStateAction<Wallet>> };
const PilotContext = createContext<Context | null>(null);
const key = 'uncovr.pilot.wallet.v1';
function read() {
  try {
    return parseWallet(Storage.getItemSync(key));
  } catch {
    return newWallet();
  }
}
export function PilotProvider({ children }: PropsWithChildren) {
  const [wallet, update] = useState(read);
  const failed = useRef(false);
  useEffect(() => {
    try {
      Storage.setItemSync(key, JSON.stringify(wallet));
    } catch {
      if (!failed.current) {
        failed.current = true;
        Alert.alert('Could not save on this phone', 'Changes may disappear when you close UNCOVR.');
      }
    }
  }, [wallet]);
  return <PilotContext.Provider value={{ wallet, update }}>{children}</PilotContext.Provider>;
}
export function useWallet() {
  const value = useContext(PilotContext);
  if (!value) throw new Error('Pilot wallet is unavailable outside the local test mode.');
  return value;
}
