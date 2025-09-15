import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
// import { Icon } from 'react-native-elements';
// import axios from 'axios';
import styles from './StylesLogin';   // Import styles
import {API_URL} from '@env'
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const Login = ({ navigation }) => {
  console.log(API_URL);
  
  const [emailId, setEmailId] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!emailId.trim() || !password.trim()) {
      Alert.alert('Validation Error','Email and Password are required.');
      return;
    }
    try {      
      // Replace with your actual backend URL
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        emailId,
        password,
      });

      if (response.data.token) {
        const { token, user_id, user_name, role_id, email_id, year } = response.data;
        

        if (role_id === 1 && year) {
         await AsyncStorage.setItem('year', String(year));}
        else{
        await AsyncStorage.removeItem('year');}
        
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('user_id', String(user_id));
        await AsyncStorage.setItem('email_id', String(email_id));
        await AsyncStorage.setItem('user_name',user_name);
        await AsyncStorage.setItem('role_id', String(role_id));
        
        console.log( user_id, user_name, role_id, email_id, year );
      
        // 👇 Pass user_id to Dashboard
        navigation.navigate('StudentLayout');
                // navigation.navigate('Dashboard');

      }

       else {
        Alert.alert('Login Failed', 'An unexpected error occurred.');
      }
    }
     catch (error) {
      if (error.response && error.response.status === 401) {
        Alert.alert('Login Failed', 'Invalid email or password.');
      } else {
        console.log('Login Error:', error);
        Alert.alert('Login Error', 'An error occurred while trying to log in.');
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.loginBox}>
        <Text style={styles.welcomeText}>Welcome Back!</Text>

        <View style={styles.inputContainer}>
          {/* <Icon name="person-outline" type="ionicon" color="#86939e" /> */}
          <TextInput
            style={styles.input}
            placeholder="Username"
            onChangeText={setEmailId}
            value={emailId}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputContainer}>
          {/* <Icon name="lock-closed-outline" type="ionicon" color="#86939e" /> */}
          <TextInput
            style={styles.input}
            placeholder="Password"
            onChangeText={setPassword}
            value={password}
            secureTextEntry
          />
        </View>

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>LOGIN</Text>
        </TouchableOpacity>

        <Text style={styles.orText}>or</Text>

        <TouchableOpacity style={styles.googleButton}>
          {/* <Icon name="logo-google" type="ionicon" color="#4285F4" size={20} /> */}
          <Text style={styles.googleButtonText}>Sign in with Google</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Login;

// const Login = () => {
//     return(
//         <View  style={{backgroundColor:'#000', padding:50, marginTop:50}}>
//             <Text style={{color:'#000', padding:50, marginTop:50}}>Hiu</Text>
//         </View>
//     )
// }

// export default Login;