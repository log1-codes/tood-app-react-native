
import { StyleSheet, Text } from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';

function App() {

  return (
    <SafeAreaProvider>
      <Text>welcome to TODO APP</Text>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({

});

export default App;
