import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, Button } from 'react-native';
import TodoItem from '../components/TodoItem';
import useTodos from '../hooks/useTodos';
import useNetwork from '../hooks/useNetwork';
import { useAuth } from '@clerk/clerk-expo';
import { flushQueue } from '../storage/syncQueue';

export default function TodoScreen(){
  const { user } = useAuth();
  const isOnline = useNetwork();
  const { todos, addTodo, toggleComplete, removeTodo } = useTodos(user?.id, isOnline);
  const [title, setTitle] = useState('');

  useEffect(()=>{
    if (isOnline && user) flushQueue(user.id);
  }, [isOnline, user]);

  return (
    <View style={{flex:1, padding:16, backgroundColor:'#f4f6f8'}}>
      <View style={{flexDirection:'row', alignItems:'center', justifyContent:'space-between'}}>
        <Text style={{fontSize:20}}>My Todos</Text>
        <Text style={{color: isOnline ? 'green':'orange'}}>{isOnline ? 'Online':'Offline'}</Text>
      </View>

      <View style={{flexDirection:'row', marginTop:12}}>
        <TextInput placeholder="New todo" value={title} onChangeText={setTitle} style={{flex:1, padding:8, backgroundColor:'#fff', borderRadius:8}} />
        <Button title="Add" onPress={()=>{ if(title.trim()) { addTodo({title, description:'', group_id:null}); setTitle(''); } }} />
      </View>

      <FlatList data={todos} keyExtractor={i=>i.id} renderItem={({item}) => (
        <TodoItem todo={item} onToggle={toggleComplete} onDelete={removeTodo} />
      )} style={{marginTop:16}} />
    </View>
  )
}
