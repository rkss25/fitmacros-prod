import { useEffect, useState } from 'react';
import {
  getNetworkSnapshot,
  subscribeToNetworkStatus,
} from '../network/networkStatus';

export default function useNetworkStatus() {
  const [status, setStatus] = useState(() => getNetworkSnapshot());

  useEffect(() => {
    return subscribeToNetworkStatus(setStatus);
  }, []);

  return status;
}
