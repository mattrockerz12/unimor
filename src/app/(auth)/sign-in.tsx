import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";

import { authClient } from "@/lib/auth-client";

// Placeholder UI: styled with theme tokens once the design system lands.
export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleEmailSignIn() {
    setError(null);
    setLoading(true);
    const { error } = await authClient.signIn.email({ email, password });
    setLoading(false);
    if (error) setError(error.message ?? "Sign in failed");
  }

  async function handleGitHubSignIn() {
    setError(null);
    // The Expo plugin turns "/" into a unimor:// deep link and stores the session.
    const { error } = await authClient.signIn.social({ provider: "github", callbackURL: "/" });
    if (error) setError(error.message ?? "GitHub sign in failed");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign in</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        autoComplete="password"
        value={password}
        onChangeText={setPassword}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Button title={loading ? "Signing in..." : "Sign in"} onPress={handleEmailSignIn} disabled={loading} />
      <Button title="Continue with GitHub" onPress={handleGitHubSignIn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, gap: 12 },
  title: { fontSize: 22, fontWeight: "700" },
  input: { borderWidth: 1, borderRadius: 6, padding: 12 },
  error: { color: "red" },
});
