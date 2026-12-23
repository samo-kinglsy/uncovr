import { Redirect } from 'expo-router';

import { PilotHistory } from '@/components/pilot/screens';
import { isPilot } from '@/lib/pilot/mode';

export default function HistoryRoute() {
  return isPilot ? <PilotHistory /> : <Redirect href="/ask-uncovr" />;
}
