import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { getLocalTodos, upsertLocalTodo, deleteLocalTodo, enqueueSync } from '../storage/localDb';
import { v4 as uuidv4 } from 'uuid';

export default function useTodos(userId, isOnline) {
  const [todos, setTodos] = useState([]);
  useEffect(() => {
    async function load() {
      const local = await getLocalTodos(userId || 'guest');
      setTodos(local);
      if (isOnline && userId) {
        const { data, error } = await supabase.from('todos').select('*').eq('user_id', userId);
        if (!error && data) {
          for (const t of data) {
            await upsertLocalTodo(t);
          }
          const refreshed = await getLocalTodos(userId);
          setTodos(refreshed);
        }
      }
    }
    if (userId) load();
  }, [userId, isOnline]);

  async function addTodo({title, description, group_id}){
    const id = uuidv4();
    const now = new Date().toISOString();
    const todo = { id, user_id: userId, title, description, is_completed:false, group_id, created_at: now, updated_at: now };
    await upsertLocalTodo(todo);
    await enqueueSync('upsert_todo', todo);
    setTodos(await getLocalTodos(userId));
  }

  async function toggleComplete(todo) {
    const updated = {...todo, is_completed: !todo.is_completed, updated_at: new Date().toISOString()};
    await upsertLocalTodo(updated);
    await enqueueSync('upsert_todo', updated);
    setTodos(await getLocalTodos(userId));
  }

  async function removeTodo(id) {
    await deleteLocalTodo(id);
    await enqueueSync('delete_todo', {id});
    setTodos(await getLocalTodos(userId));
  }

  return { todos, addTodo, toggleComplete, removeTodo };
}
