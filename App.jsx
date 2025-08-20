
import { StyleSheet, Text } from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen'
function App() {

  return (
    <SafeAreaProvider 
    style={styles.container}
    >
      <HomeScreen/>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
    container :{
      height:"100%",
      width:"100%",
      backgroundColor:"#fff",
      padding:"4%"
    }
});

export default App;
