import { Redirect } from 'expo-router';
import { useAuthStore } from '../store/authStore';

export default function Index() {
  const { isAuthenticated, isPinSet } = useAuthStore();

  if (!isPinSet) return <Redirect href={'/(auth)/setup' as any} />;
  if (!isAuthenticated) return <Redirect href={'/(auth)/lock' as any} />;
  return <Redirect href={'/(tabs)' as any} />;
}
