import { ScrollView } from 'react-native';
import AuthenticatedTheme from '@/features/protected/design/AuthenticatedTheme';
import { experienceStyles } from '@/features/protected/universal/ExperiencePrimitives';
import DeleteAccountFlow from './universal/DeleteAccountFlow';
export default function DeleteAccountNativeScreen() { return <AuthenticatedTheme><ScrollView contentContainerStyle={experienceStyles.page}><DeleteAccountFlow /></ScrollView></AuthenticatedTheme>; }
