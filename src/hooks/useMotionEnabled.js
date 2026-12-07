import { useSyncExternalStore } from 'react';
import { motionEnabled, subscribeMotion } from '../utils/motionEnv';

/** true quando o movimento está liberado; acompanha a mudança da preferência do sistema. */
export const useMotionEnabled = () => useSyncExternalStore(subscribeMotion, motionEnabled, () => false);
