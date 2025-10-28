import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { ClerkProvider, useAuth } from '@clerk/clerk-expo';
import LoginScreen from './screens/LoginScreen';
import TodoScreen from './screens/TodoScreen';
import { initLocalDb } from './storage/localDb';
import { CLERK_FRONTEND_API } from './clerkConfig';

export default function App(){
  useEffect(()=>{ initLocalDb(); }, []);
  return (
    <ClerkProvider frontendApi={CLERK_FRONTEND_API}>
      <AuthGate />
    </ClerkProvider>
  )
}

function AuthGate(){
  const { isSignedIn } = useAuth();
  if (isSignedIn === undefined) return <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><ActivityIndicator /></View>;
  return isSignedIn ? <TodoScreen /> : <LoginScreen />;
}
