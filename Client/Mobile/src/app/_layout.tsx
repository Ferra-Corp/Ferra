import { Stack } from "expo-router";
import { FerraThemeProvider } from "@/hooks/use-theme";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { SplashScreenController } from "@/lib/splash";

export default function RootLayout() {
  return (
    <FerraThemeProvider>
      <AuthProvider>
        <SplashScreenController />
        <RootNavigator />
      </AuthProvider>
    </FerraThemeProvider>
  );
}

function RootNavigator() {
  const { session } = useAuth();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>

      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
