import { Tabs, router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { LayoutDashboard, Radio, Bell, Camera, UserCircle, Settings } from 'lucide-react-native';
import { useAuth } from '@/lib/auth';
import { AquaBackground } from '@/components/AquaBackground';
import { colors } from '@/lib/theme';

export default function TabsLayout() {
  const { session, loading } = useAuth();

  useEffect(() => {
    if (!loading && !session) router.replace('/(auth)');
  }, [loading, session]);

  if (loading) {
    return (
      <AquaBackground>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={colors.teal} size="large" />
        </View>
      </AquaBackground>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.teal,
        tabBarInactiveTintColor: colors.textDimDark,
        tabBarStyle: {
          backgroundColor: '#08202E',
          borderTopColor: colors.borderDark,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 6,
          paddingTop: 6,
        },
        sceneStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <LayoutDashboard size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="sensors"
        options={{ title: 'Sensors', tabBarIcon: ({ color }) => <Radio size={24} color={color} /> }}
      />
      <Tabs.Screen
        name="alerts"
        options={{ title: 'Alerts', tabBarIcon: ({ color }) => <Bell size={24} color={color} /> }}
      />
      <Tabs.Screen
        name="camera"
        options={{ title: 'Camera', tabBarIcon: ({ color }) => <Camera size={24} color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: ({ color }) => <UserCircle size={24} color={color} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Settings', tabBarIcon: ({ color }) => <Settings size={24} color={color} /> }}
      />
    </Tabs>
  );
}
