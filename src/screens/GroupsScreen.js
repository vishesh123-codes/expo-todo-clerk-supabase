import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, FlatList } from 'react-native';
import { v4 as uuidv4 } from 'uuid';
import { runSqlAsync } from '../storage/localDb';
import { enqueueSync } from '../storage/localDb';

export default function GroupsScreen({userId}){
  const [groups, setGroups] = useState([]);
  const [name, setName] = useState('');
  useEffect(()=>{ load(); }, []);
  async function load(){
    try{
      const res = await runSqlAsync(`select * from groups where user_id = ? order by datetime(createdt) desc`, [userId]);
      const rows = [];
      for(let i=0;i<res.rows.length;i++) rows.push(res.rows.item(i));
      setGroups(rows);
    }catch(e){console.warn(e)}
  }
  async function add(){
    const id = uuidv4();
    const g = { id, user_id: userId, name, createdt: new Date().toISOString() };
    await runSqlAsync(`insert into groups (id, user_id, name, createdt) values (?,?,?,?)`, [g.id,g.user_id,g.name,g.createdt]);
    await enqueueSync('upsert_group', g);
    setName('');
    load();
  }
  return (
    <View style={{flex:1,padding:12}}>
      <Text style={{fontSize:18}}>Groups</Text>
      <View style={{flexDirection:'row', marginTop:8}}>
        <TextInput placeholder="Group name" value={name} onChangeText={setName} style={{flex:1, padding:8, backgroundColor:'#fff', borderRadius:8}} />
        <Button title="Add" onPress={add} />
      </View>
      <FlatList data={groups} keyExtractor={g=>g.id} renderItem={({item})=> (
        <View style={{padding:10, marginTop:8, backgroundColor:'#fff', borderRadius:8}}>
          <Text>{item.name}</Text>
        </View>
      )} />
    </View>
  )
}
