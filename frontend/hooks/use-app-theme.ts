import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

export function useAppTheme() {
  try {
    const { user } = useAuth();
    
    if (user?.gender === 'female') {
      return Colors.female;
    }
    
    if (user?.gender === 'male') {
      return Colors.male;
    }
    
    // Fallback for 'prefer_not_to_say' or unauthenticated users
    return Colors.default;
  } catch (e) {
    // If used completely outside AuthContext (e.g. error boundaries), fallback safely
    return Colors.default;
  }
}
