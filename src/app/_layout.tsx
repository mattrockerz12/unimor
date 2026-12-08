import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { authClient } from "@/lib/auth-client";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "Hind-Bold": require("@/assets/fonts/Hind-Bold.ttf"),
    "Hind-Regular": require("@/assets/fonts/Hind-Regular.ttf"),
    "Hind-SemiBold": require("@/assets/fonts/Hind-SemiBold.ttf"),
    "Hind-Medium": require("@/assets/fonts/Hind-Medium.ttf"),
    "Hind-Light": require("@/assets/fonts/Hind-Light.ttf"),
  });
  const { data: session, isPending } = authClient.useSession();

  const ready = fontsLoaded && !isPending;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // Keep the splash screen up until fonts and the stored session are loaded,
  // so signed-in users don't flash the sign-in screen.
  if (!ready) return null;

  const signedIn = !!session;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="index" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)/onboarding" />
        <Stack.Screen name="(auth)/sign-in" />
      </Stack.Protected>
    </Stack>
  );
}
