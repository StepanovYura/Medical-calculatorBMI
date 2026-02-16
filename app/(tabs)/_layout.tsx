import { Tabs } from "expo-router";
import React from "react";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2f95dc",
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "1",
          tabBarLabel: "1",
        }}
      />
      <Tabs.Screen
        name="result"
        options={{
          title: "2",
          tabBarLabel: "2",
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "3",
          tabBarLabel: "3",
        }}
      />
      <Tabs.Screen
        name="info"
        options={{
          title: "4",
          tabBarLabel: "4",
        }}
      />
    </Tabs>
  );
}
