import * as Network from 'expo-network';
import { useEffect, useState } from 'react';

export default function useNetwork() {
  const [isConnected, setIsConnected] = useState(true);
  useEffect(() => {
    let mounted = true;
    async function check() {
      try {
        const status = await Network.getNetworkStateAsync();
        if (mounted) setIsConnected(status.isConnected && status.isInternetReachable);
      } catch(e) {
        if (mounted) setIsConnected(true);
      }
    }
    check();
    const id = setInterval(check, 5000);
    return () => { mounted = false; clearInterval(id); };
  }, []);
  return isConnected;
}
