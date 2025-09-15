import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Student Pages
import Login from '../../pages/LoginPage/Login.jsx'
import Dashboard from '../../pages/StudentPages/Dashboard';
import History from '../../pages/StudentPages/History';
import ScheduledMeetings from '../../pages/StudentPages/ScheduledMeetings';
import StudentLayout from '../../pages/StudentPages/StudentLayout';
import Profile from '../../pages/StudentPages/Profile.jsx';
import { Text, View } from 'react-native';

const Stack = createNativeStackNavigator();

const Routes = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        {/* Login Page */}
        <Stack.Screen name="Login" component={Login} />

        {/* Student (wrapper for Dashboard , History , Scheduled Meetings , Student Layout,) */}
        <Stack.Screen name="StudentLayout" component={StudentLayout} /> 
        <Stack.Screen name="Dashboard" component={Dashboard} />
        <Stack.Screen name="History" component={History} />
        <Stack.Screen name="ScheduledMeetings" component={ScheduledMeetings} />
        <Stack.Screen name="Profile" component={Profile} />

        {/* Student (wrapper for Dashboard , History , Scheduled Meetings , Student Layout,) 
        
        <Stack.Screen name="AdminLayout" component={AdminLayout} /> 
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
        <Stack.Screen name="AdminHistory" component={AdminHistory} />
        <Stack.Screen name="AdminScheduledMeetings" component={ScheduledMeetings} />
        <Stack.Screen name="Profile" component={Profile} /> */}


      </Stack.Navigator>
    </NavigationContainer>
  ); 
};

export default Routes;
