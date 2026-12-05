import { Tabs } from 'expo-router';
import { Text } from 'react-native';

const tabIcons = {
  home: '⌂',
  saved: '♡',
  routine: '☼',
  profile: '◉',
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: '#76618F',
        tabBarInactiveTintColor: '#A9A1AE',

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          marginBottom: 5,
        },

        tabBarIcon: ({ color }) => (
          <Text
            style={{
              color,
              fontSize: 22,
              lineHeight: 26,
            }}
          >
            {tabIcons[route.name] || '•'}
          </Text>
        ),

        tabBarStyle: {
          height: 66,
          paddingTop: 7,
          borderTopColor: '#F0ECF2',
          backgroundColor: '#FFFFFF',
          elevation: 8,
        },
      })}
    >
      <Tabs.Screen
        name="home"
        options={{ title: 'Home' }}
      />

      <Tabs.Screen
        name="saved"
        options={{ title: 'Favorites' }}
      />

      <Tabs.Screen
        name="routine"
        options={{ title: 'My Routine' }}
      />

      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile' }}
      />
    </Tabs>
  );
}