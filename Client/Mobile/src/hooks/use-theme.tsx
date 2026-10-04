import AsyncStorage from "@react-native-async-storage/async-storage"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react"
import { useColorScheme } from "react-native"
import { darkColors, lightColors, type FerraColors } from "@/constants/theme"

const STORAGE_KEY = "ferra_theme_preference"

// "system" tracks the device setting live; "light"/"dark" is an explicit
// override the user picked via the in-app toggle — mirrors next-themes'
// `defaultTheme="system"` behavior on the web (Client/Web/components/theme-provider.tsx).
type ThemePreference = "system" | "light" | "dark"

export type FerraTheme = {
  colors: FerraColors
  scheme: "light" | "dark"
  preference: ThemePreference
  toggle: () => void
}

const ThemeContext = createContext<FerraTheme | null>(null)

export function FerraThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme() === "dark" ? "dark" : "light"
  const [preference, setPreference] = useState<ThemePreference>("system")

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored === "light" || stored === "dark") setPreference(stored)
    })
  }, [])

  const scheme = preference === "system" ? systemScheme : preference

  // Always flips to an explicit light/dark choice (never back to "system")
  // once touched — same one-way behavior as the web's ThemeToggle/hotkey.
  const toggle = useCallback(() => {
    const next = scheme === "dark" ? "light" : "dark"

    setPreference(next)
    AsyncStorage.setItem(STORAGE_KEY, next)
  }, [scheme])

  const value: FerraTheme = {
    colors: scheme === "dark" ? darkColors : lightColors,
    scheme,
    preference,
    toggle,
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useFerraTheme(): FerraTheme {
  const context = useContext(ThemeContext)

  if (!context)
    throw new Error("useFerraTheme must be used within a FerraThemeProvider")

  return context
}
