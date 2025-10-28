import React from 'react';
import { View, Text, Button } from 'react-native';
import { useAuth } from '@clerk/clerk-expo';

export default function LoginScreen(){
  const { signIn } = useAuth();
  return (
    <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
      <Text style={{fontSize:20, marginBottom:12}}>Welcome — please sign in</Text>
      <Text style={{color:'#666', marginBottom:12}}>Replace placeholders in src/clerkConfig.js with your Clerk frontend API and use the Clerk SDK flows.</Text>
      <Button title="Open Clerk sign-in (placeholder)" onPress={() => { /* Integrate Clerk hosted auth in production */ }} />
    </View>
  )
}
