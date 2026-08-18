import { StyleSheet, Text, View } from 'react-native';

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
  },

  title: {
    fontSize: 32,
    fontWeight: '700',
  },
});