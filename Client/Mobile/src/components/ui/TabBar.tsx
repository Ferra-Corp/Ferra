import { Tabs } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { fonts } from "@/constants/theme";
import { useFerraTheme } from "@/hooks/use-theme";

// Derived from <Tabs>'s own prop type rather than imported from
// @react-navigation/bottom-tabs directly — expo-router vends a structurally
// similar but nominally distinct copy of these types, so the two don't unify.
type TabBarProp = NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>;
type CustomTabBarProps = Parameters<TabBarProp>[0];

// Floating pill nav — mirrors .nav / .nav-link[aria-current="page"] in globals.css:
// a rounded floating bar, active item gets a solid pill highlight behind it.
export function CustomTabBar({
  state,
  descriptors,
  navigation,
  insets,
}: CustomTabBarProps) {
  const { colors } = useFerraTheme();

  return (
    <View
      style={{
        position: "absolute",
        alignSelf: "center", // Replaces left/right so the container dynamically sizes to its contents
        bottom: Math.max(insets.bottom, 12),
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        padding: 8,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: `rgba(${colors.ink.join(", ")}, 0.14)`,
        backgroundColor: colors.fxNav,
        shadowColor: "#2b2b2d",
        shadowOpacity: 0.16,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 6,
      }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const label = (options.title ?? route.name) as string;
        const color = isFocused
          ? colors.fxAccentInk
          : `rgba(${colors.ink.join(", ")}, 0.5)`;

        function onPress() {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented)
            navigation.navigate(route.name);
        }

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={{
              // Removed flex: 1 so the item hugs its content (icon only vs icon + text)
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              paddingVertical: 10,
              paddingHorizontal: isFocused ? 14 : 10, // Added dynamic padding so the active pill breathes better
              borderRadius: 22,
              backgroundColor: isFocused ? colors.fxPill : "transparent",
              shadowColor: isFocused ? "#2b2b2d" : "transparent",
              shadowOpacity: isFocused ? 0.14 : 0,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            {options.tabBarIcon?.({ focused: isFocused, color, size: 18 })}

            {isFocused && (
              <Text
                numberOfLines={1}
                style={{ fontFamily: fonts.sansMedium, fontSize: 11, color }}
              >
                {label}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
