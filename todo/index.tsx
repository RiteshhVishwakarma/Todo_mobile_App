import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { registerRootComponent } from 'expo';
import { StyleSheet } from 'react-native';
import App from './App';

function Root() {
  return (
    <GestureHandlerRootView style={StyleSheet.absoluteFill}>
      <App />
    </GestureHandlerRootView>
  );
}

registerRootComponent(Root);
