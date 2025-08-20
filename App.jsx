import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen.jsx'; 
import SignUpScreen from './src/screens/SignUpScreen.jsx';  
import SignInScreen from './src/screens/SignInScreen.jsx';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import Dashbord from './src/screens/Dashboard.jsx'
const Stack = createStackNavigator();

const StackNavigator = () => {
  return (
    <Stack.Navigator 
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#FAFAFA' },
      }}
    >
      <Stack.Screen 
        name="Home" 
        component={HomeScreen}
      />
      <Stack.Screen 
        name="SignUp" 
        component={SignUpScreen}
        options={{ 
          title: 'Create Account',
          headerShown: true,
          headerStyle: { backgroundColor: '#FAFAFA' },
          headerTitleStyle: { color: '#1A1A1A' },
        }}
      />
      <Stack.Screen 
        name="SignIn" 
        component={SignInScreen}
        options={{ 
          title: 'Sign In',
          headerShown: true,
          headerStyle: { backgroundColor: '#FAFAFA' },
          headerTitleStyle: { color: '#1A1A1A' },
        }}
      />
      <Stack.Screen 
        name='Dashboard'
        component={Dashbord}
        options={{ 
          title: 'Dashboard',
          headerShown: true,
          headerStyle: { backgroundColor: '#FAFAFA' },
          headerTitleStyle: { color: '#1A1A1A' },
        }}
      />
    </Stack.Navigator>
  );
};

function App() {
  
  return (
    <SafeAreaProvider style={styles.container}>
      <NavigationContainer>
        <StackNavigator/>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
});

export default App;