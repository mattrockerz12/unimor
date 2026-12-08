import { Button, Text, View, StyleSheet } from "react-native";

import { authClient } from "@/lib/auth-client";

export default function Index() {
  const { data: session } = authClient.useSession();

  return (
    <View style={styles.container}>
      <Text>Signed in as {session?.user.email}</Text>
      <Button title="Sign out" onPress={() => authClient.signOut()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
});
