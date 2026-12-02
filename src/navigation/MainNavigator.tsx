import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Feather from 'react-native-vector-icons/Feather';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { HomeTabScreen } from '../features/home/screens/HomeTabScreen';
import { ProfileTabScreen } from '../features/profile/screens/ProfileTabScreen';
import { RecipeDetailsScreen } from '../features/recipes/screens/RecipeDetailsScreen';
import { theme } from '../theme/theme';
import type { MainStackParamList, MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<MainStackParamList>();

type TabIconProps = {
  focused: boolean;
  color: string;
  size: number;
};

const HomeTabIcon = ({ color, size }: TabIconProps): React.ReactElement => (
  <Feather name="home" size={size} color={color} />
);
const FavouritesTabIcon = ({
  color,
  size,
}: TabIconProps): React.ReactElement => (
  <Feather name="heart" size={size} color={color} />
);
const ProfileTabIcon = ({ color, size }: TabIconProps): React.ReactElement => (
  <Feather name="user" size={size} color={color} />
);

const MainTabs: React.FC = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: theme.colors.textSecondary,
      tabBarLabelStyle: {
        fontSize: theme.typography.fontSize.xs,
        fontWeight: theme.typography.fontWeight.semibold,
      },
      tabBarStyle: {
        backgroundColor: theme.colors.card,
        borderTopColor: theme.colors.border,
        paddingTop: theme.spacing.xs,
        paddingBottom: theme.spacing.xs,
      },
    }}
  >
    <Tab.Screen
      name="Home"
      component={HomeTabScreen}
      options={{ tabBarLabel: 'Home', tabBarIcon: HomeTabIcon }}
    />
    <Tab.Screen
      name="Favourites"
      component={FavouritesScreen}
      options={{ tabBarLabel: 'Favourites', tabBarIcon: FavouritesTabIcon }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileTabScreen}
      options={{ tabBarLabel: 'Profile', tabBarIcon: ProfileTabIcon }}
    />
  </Tab.Navigator>
);

export const MainNavigator: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MainTabs" component={MainTabs} />
    <Stack.Screen name="RecipeDetails" component={RecipeDetailsScreen} />
  </Stack.Navigator>
);
