import { Pressable, View } from "react-native"
import { Badge, type BadgeTone } from "./badge"
import { Card } from "./card"
import { ThemedText } from "./themed-text"

// One full-bordered Card per row — for unbounded lists (FlatList), not
// Dashboard's bounded-preview SectionCard-with-dividers pattern.
export function ListRow({
  title,
  subtitle,
  badgeLabel,
  badgeTone,
  onPress,
}: {
  title: string
  subtitle?: string
  badgeLabel?: string
  badgeTone?: BadgeTone
  onPress: () => void
}) {
  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <Card
          style={{
            opacity: pressed ? 0.7 : 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <View style={{ flexShrink: 1, gap: 2 }}>
            <ThemedText numberOfLines={1}>{title}</ThemedText>
            {subtitle && (
              <ThemedText variant="muted" style={{ fontSize: 12 }} numberOfLines={1}>
                {subtitle}
              </ThemedText>
            )}
          </View>
          {badgeLabel && badgeTone && <Badge label={badgeLabel} tone={badgeTone} />}
        </Card>
      )}
    </Pressable>
  )
}
