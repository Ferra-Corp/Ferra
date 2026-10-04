"use client"

import { useEffect, useState } from "react"
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  Cloudy,
  Sun,
  type LucideIcon,
} from "lucide-react"
import { useAuth } from "@/_lib/Contexts/AuthContext"

// Ferra is based in Nairobi (see Footer.tsx / contact page) — fixed, since
// this is a simple company-wide dashboard greeting, not per-user location.
const LATITUDE = -1.2864
const LONGITUDE = 36.8172
const LOCATION_LABEL = "Nairobi"
const WEATHER_URL = `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}&current=temperature_2m,weather_code&timezone=Africa%2FNairobi`

type WeatherState = {
  temperature: number
  description: string
  icon: LucideIcon
}

// WMO weather codes (https://open-meteo.com/en/docs), collapsed to the
// handful of buckets worth distinguishing in a small dashboard chip.
function describeWeatherCode(code: number): { description: string; icon: LucideIcon } {
  if (code === 0) return { description: "Clear sky", icon: Sun }
  if (code === 1 || code === 2) return { description: "Partly cloudy", icon: Cloudy }
  if (code === 3) return { description: "Overcast", icon: Cloud }
  if (code === 45 || code === 48) return { description: "Foggy", icon: CloudFog }
  if (code >= 95) return { description: "Thunderstorms", icon: CloudLightning }
  if (code >= 51 && code <= 86) return { description: "Rainy", icon: CloudRain }
  return { description: "Cloudy", icon: Cloud }
}

function getGreeting(): string {
  const hour = new Date().getHours()

  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

export function GreetingWeather() {
  const { session } = useAuth()
  const [weather, setWeather] = useState<WeatherState | null>(null)

  useEffect(() => {
    fetch(WEATHER_URL)
      .then((res) => res.json())
      .then((data) => {
        const temperature = data?.current?.temperature_2m,
          code = data?.current?.weather_code

        if (typeof temperature === "number" && typeof code === "number")
          setWeather({ temperature, ...describeWeatherCode(code) })
      })
      .catch(() => {})
    // Simple one-shot fetch — refreshes on page reload, not live.
  }, [])

  const firstName =
    session?.type === "client"
      ? session.profile.contact_name.split(" ")[0]
      : session?.type === "staff"
        ? session.profile.first_name
        : null

  const Icon = weather?.icon

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-[15px] text-[rgba(var(--ink),.7)]">
        {firstName ? `${getGreeting()}, ${firstName}.` : `${getGreeting()}.`}
      </p>
      {weather && Icon && (
        <span className="flex items-center gap-1.5 rounded-full border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-3 py-1.5 text-[13px] text-[rgba(var(--ink),.7)]">
          <Icon className="h-4 w-4" />
          {Math.round(weather.temperature)}°C in {LOCATION_LABEL} · {weather.description}
        </span>
      )}
    </div>
  )
}
