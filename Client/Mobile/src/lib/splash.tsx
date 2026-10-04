import {
  Barlow_400Regular,
  Barlow_500Medium,
  Barlow_600SemiBold,
  Barlow_700Bold,
} from "@expo-google-fonts/barlow"
import {
  BarlowCondensed_500Medium,
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
} from "@expo-google-fonts/barlow-condensed"
import { useFonts } from "expo-font"
import { SplashScreen } from "expo-router"
import { useAuth } from "./auth-context"

SplashScreen.preventAutoHideAsync()

export function SplashScreenController() {
  const { loading } = useAuth()
  const [fontsLoaded] = useFonts({
    Barlow_400Regular,
    Barlow_500Medium,
    Barlow_600SemiBold,
    Barlow_700Bold,
    BarlowCondensed_500Medium,
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
  })

  if (!loading && fontsLoaded) SplashScreen.hide()

  return null
}
