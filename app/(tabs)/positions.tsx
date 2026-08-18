import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/theme/theme';

export default function PositionsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Positions</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },

  title: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
});