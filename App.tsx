import React, { useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoginScreen } from './src/features/auth/screens/LoginScreen';
import { RegisterScreen } from './src/features/auth/screens/RegisterScreen';
import { SplashScreen } from './src/features/auth/screens/SplashScreen';

function App() {
  const [screen, setScreen] = useState<'splash' | 'login' | 'register'>(
    'splash',
  );

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {screen === 'splash' ? (
        <SplashScreen
          onLogin={() => setScreen('login')}
          onRegister={() => setScreen('register')}
        />
      ) : screen === 'login' ? (
        <LoginScreen
          onBackToSplash={() => setScreen('splash')}
          onRegister={() => setScreen('register')}
        />
      ) : (
        <RegisterScreen
          onBackToSplash={() => setScreen('splash')}
          onLogin={() => setScreen('login')}
        />
      )}
    </SafeAreaProvider>
  );
}

export default App;
