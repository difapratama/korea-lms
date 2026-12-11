import { Tabs } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppearance } from "@/contexts/AppearanceContext";

const tabs = [
  { route: "index", title: "Home", icon: { ios: "house", android: "home", web: "home" } },
  { route: "study", title: "Study", icon: { ios: "graduationcap", android: "school", web: "school" } },
  { route: "mistakes", title: "Mistakes", icon: { ios: "arrow.counterclockwise", android: "history", web: "history" } },
  { route: "textboox", title: "TextBoox", icon: { ios: "book", android: "menu_book", web: "menu_book" } },
  { route: "profile", title: "Profile", icon: { ios: "person.crop.circle", android: "account_circle", web: "account_circle" } },
] satisfies { route: string; title: string; icon: SymbolViewProps["name"] }[];

export default function TabsLayout() {
  const { colors } = useAppearance();
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        tabBarPosition: "bottom",
        tabBarLabelPosition: "below-icon",
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.secondary,
        tabBarStyle: { height: 68 + bottom, backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarItemStyle: { paddingVertical: 6 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      }}
    >
      {tabs.map(({ route, title, icon }) => (
        <Tabs.Screen
          key={route}
          name={route}
          options={{
            title,
            headerShown: route !== "index",
            tabBarIcon: ({ color, size }) => <SymbolView name={icon} tintColor={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
