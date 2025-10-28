import React from 'react';
import { View, Text, Pressable } from 'react-native';

export default function TodoItem({todo, onToggle, onDelete}){
  return (
    <View style={{padding:12, backgroundColor:'#fff', marginVertical:6, borderRadius:10, flexDirection:'row', alignItems:'center', justifyContent:'space-between', elevation:1}}>
      <Pressable onPress={()=>onToggle(todo)} style={{flex:1}}>
        <Text style={{fontSize:16, textDecorationLine: todo.is_completed ? 'line-through':'none'}}>{todo.title}</Text>
        {todo.description ? <Text style={{color:'#666', marginTop:4}}>{todo.description}</Text> : null}
      </Pressable>
      <Pressable onPress={()=>onDelete(todo.id)} style={{marginLeft:12}}>
        <Text style={{color:'red'}}>Delete</Text>
      </Pressable>
    </View>
  )
}
