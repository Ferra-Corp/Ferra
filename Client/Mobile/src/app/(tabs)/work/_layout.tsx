import { Stack } from "expo-router"
import { useFerraTheme } from "@/hooks/use-theme"

export default function WorkLayout() {
  const { colors } = useFerraTheme()

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.fxBg },
      }}
    />
  )
}
