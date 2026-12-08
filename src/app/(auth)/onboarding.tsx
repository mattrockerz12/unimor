import { router } from "expo-router";
import { Button, StyleSheet, Text, View } from "react-native";

// Placeholder: the 3-page pager and onboardingSeen flag come with the auth phase.
export default function Onboarding() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Unimor</Text>
      <Button title="Get started" onPress={() => router.push("/sign-in")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  title: { fontSize: 22, fontFamily: "Hind-Bold" },
});
