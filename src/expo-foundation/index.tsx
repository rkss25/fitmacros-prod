import { StyleSheet, Text, View } from 'react-native';

export default function ExpoFoundationScreen() {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        fitmacros
      </Text>
      <Text style={styles.message}>Universal migration foundation</Text>
      <Text style={styles.detail}>Phase 1B.1 placeholder — no product features are migrated here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  message: {
    fontSize: 16,
    marginTop: 12,
  },
  detail: {
    fontSize: 13,
    marginTop: 8,
    maxWidth: 440,
    textAlign: 'center',
  },
});
