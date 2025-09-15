import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useAuth} from '../contexts/AuthContext';
import {ActivityIndicator, View, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Import screens
import SplashScreen from '../screens/SplashScreen';
import LoginSelectionScreen from '../screens/LoginSelectionScreen';
import StudentLoginScreen from '../screens/StudentLoginScreen';
import FacultyLoginScreen from '../screens/FacultyLoginScreen';
import StudentRegisterScreen from '../screens/StudentRegisterScreen';

// Student screens
import StudentDashboard from '../screens/student/StudentDashboard';
import CreateODScreen from '../screens/student/CreateODScreen';
import MyODsScreen from '../screens/student/MyODsScreen';
import UploadProofScreen from '../screens/student/UploadProofScreen';
import StudentNotifications from '../screens/student/StudentNotifications';
import StudentProfile from '../screens/student/StudentProfile';

// Faculty screens
import FacultyDashboard from '../screens/faculty/FacultyDashboard';
import ODRequestsScreen from '../screens/faculty/ODRequestsScreen';
import ODDetailsScreen from '../screens/faculty/ODDetailsScreen';
import FacultyNotifications from '../screens/faculty/FacultyNotifications';
import FacultyProfile from '../screens/faculty/FacultyProfile';
import StudentsListScreen from '../screens/faculty/StudentsListScreen';

import {theme} from '../utils/theme';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack (Login/Register screens)
const AuthStack = () => (
  <Stack.Navigator
    initialRouteName="LoginSelection"
    screenOptions={{
      headerStyle: {
        backgroundColor: theme.colors.primary,
      },
      headerTintColor: '#fff',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    }}>
    <Stack.Screen 
      name="LoginSelection" 
      component={LoginSelectionScreen}
      options={{
        title: 'OD Management System',
        headerBackTitleVisible: false,
      }}
    />
    <Stack.Screen 
      name="StudentLogin" 
      component={StudentLoginScreen}
      options={{
        title: 'Student Login',
        headerBackTitleVisible: false,
      }}
    />
    <Stack.Screen 
      name="FacultyLogin" 
      component={FacultyLoginScreen}
      options={{
        title: 'Faculty Login',
        headerBackTitleVisible: false,
      }}
    />
    <Stack.Screen 
      name="StudentRegister" 
      component={StudentRegisterScreen}
      options={{
        title: 'Student Registration',
        headerBackTitleVisible: false,
      }}
    />
  </Stack.Navigator>
);

// Student Tab Navigator
const StudentTabs = () => (
  <Tab.Navigator
    screenOptions={({route}) => ({
      tabBarIcon: ({focused, color, size}) => {
        let iconName: string;

        if (route.name === 'Dashboard') {
          iconName = focused ? 'view-dashboard' : 'view-dashboard-outline';
        } else if (route.name === 'MyODs') {
          iconName = focused ? 'file-document' : 'file-document-outline';
        } else if (route.name === 'CreateOD') {
          iconName = focused ? 'plus-circle' : 'plus-circle-outline';
        } else if (route.name === 'Notifications') {
          iconName = focused ? 'bell' : 'bell-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'account' : 'account-outline';
        } else {
          iconName = 'help';
        }

        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: 'gray',
      tabBarStyle: {
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: theme.colors.outline,
        paddingTop: 5,
        paddingBottom: 5,
        height: 60,
      },
      headerStyle: {
        backgroundColor: theme.colors.primary,
      },
      headerTintColor: '#fff',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    })}>
    <Tab.Screen 
      name="Dashboard" 
      component={StudentDashboard}
      options={{title: 'Dashboard'}}
    />
    <Tab.Screen 
      name="MyODs" 
      component={MyODsScreen}
      options={{title: 'My ODs'}}
    />
    <Tab.Screen 
      name="CreateOD" 
      component={CreateODScreen}
      options={{title: 'Create OD'}}
    />
    <Tab.Screen 
      name="Notifications" 
      component={StudentNotifications}
      options={{title: 'Notifications'}}
    />
    <Tab.Screen 
      name="Profile" 
      component={StudentProfile}
      options={{title: 'Profile'}}
    />
  </Tab.Navigator>
);

// Faculty Tab Navigator
const FacultyTabs = () => (
  <Tab.Navigator
    screenOptions={({route}) => ({
      tabBarIcon: ({focused, color, size}) => {
        let iconName: string;

        if (route.name === 'Dashboard') {
          iconName = focused ? 'view-dashboard' : 'view-dashboard-outline';
        } else if (route.name === 'ODRequests') {
          iconName = focused ? 'file-document-multiple' : 'file-document-multiple-outline';
        } else if (route.name === 'Students') {
          iconName = focused ? 'account-group' : 'account-group-outline';
        } else if (route.name === 'Notifications') {
          iconName = focused ? 'bell' : 'bell-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'account' : 'account-outline';
        } else {
          iconName = 'help';
        }

        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: 'gray',
      tabBarStyle: {
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: theme.colors.outline,
        paddingTop: 5,
        paddingBottom: 5,
        height: 60,
      },
      headerStyle: {
        backgroundColor: theme.colors.primary,
      },
      headerTintColor: '#fff',
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    })}>
    <Tab.Screen 
      name="Dashboard" 
      component={FacultyDashboard}
      options={{title: 'Dashboard'}}
    />
    <Tab.Screen 
      name="ODRequests" 
      component={ODRequestsScreen}
      options={{title: 'OD Requests'}}
    />
    <Tab.Screen 
      name="Students" 
      component={StudentsListScreen}
      options={{title: 'Students'}}
    />
    <Tab.Screen 
      name="Notifications" 
      component={FacultyNotifications}
      options={{title: 'Notifications'}}
    />
    <Tab.Screen 
      name="Profile" 
      component={FacultyProfile}
      options={{title: 'Profile'}}
    />
  </Tab.Navigator>
);

// Main App Navigator
const AppStack = () => {
  const {userRole} = useAuth();

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      {userRole === 'student' && (
        <>
          <Stack.Screen name="StudentTabs" component={StudentTabs} />
          <Stack.Screen 
            name="UploadProof" 
            component={UploadProofScreen}
            options={{
              headerShown: true,
              title: 'Upload Proof',
              headerStyle: {backgroundColor: theme.colors.primary},
              headerTintColor: '#fff',
            }}
          />
        </>
      )}
      {(userRole === 'faculty' || userRole === 'hod' || userRole === 'admin') && (
        <>
          <Stack.Screen name="FacultyTabs" component={FacultyTabs} />
          <Stack.Screen 
            name="ODDetails" 
            component={ODDetailsScreen}
            options={{
              headerShown: true,
              title: 'OD Details',
              headerStyle: {backgroundColor: theme.colors.primary},
              headerTintColor: '#fff',
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

// Loading component
const LoadingScreen = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={theme.colors.primary} />
  </View>
);

// Main App Navigator
export const AppNavigator: React.FC = () => {
  const {isLoading, isAuthenticated} = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      {!isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthStack} />
      ) : (
        <Stack.Screen name="App" component={AppStack} />
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
});