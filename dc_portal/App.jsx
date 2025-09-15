import React from 'react';
// import LoginPage from './src/pages/LoginPage';
import {  StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Routes from '../dc_portal/src/Components/Routes/Routes'

const App = () => {
  return (
    <SafeAreaProvider>
      {/* StatusBar */}
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#fff" // match your SafeAreaView bg
      />
      <SafeAreaView style={styles.container}>
        <Routes/>
        {/* <Text>Hi</Text> */}
      </SafeAreaView>
    </SafeAreaProvider>
    // <View style={styles.container}>
    //   <Text style={{color:'#000'}}>Hi</Text>
    // </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0, // Important!
  },
});

export default App;

