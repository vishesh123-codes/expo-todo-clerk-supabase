import * as SQLite from 'expo-sqlite';
import { v4 as uuidv4 } from 'uuid';

const db = SQLite.openDatabase('todos.db');

export function initLocalDb() {
  db.transaction(tx => {
    tx.executeSql(`create table if not exists groups (id text primary key, user_id text, name text, createdt text)`);
    tx.executeSql(`create table if not exists todos (id text primary key, user_id text, group_id text, title text, description text, is_completed integer, created_at text, updated_at text)`);
    tx.executeSql(`create table if not exists sync_queue (id text primary key, action text, payload text, created_at text)`);
  });
}

export function runSqlAsync(sql, args=[]) {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(sql, args, (_, result) => resolve(result), (_, err) => reject(err));
    });
  });
}

export async function getLocalTodos(user_id) {
  const res = await runSqlAsync(`select * from todos where user_id = ? order by is_completed asc, datetime(created_at) desc`, [user_id]);
  const rows = [];
  for (let i=0;i<res.rows.length;i++) rows.push(res.rows.item(i));
  return rows;
}

export async function upsertLocalTodo(todo) {
  const now = new Date().toISOString();
  await runSqlAsync(
    `insert or replace into todos (id, user_id, group_id, title, description, is_completed, created_at, updated_at) values (?,?,?,?,?,?,?,?)`,
    [todo.id, todo.user_id, todo.group_id, todo.title, todo.description || '', todo.is_completed?1:0, todo.created_at || now, todo.updated_at || now]
  );
}

export async function deleteLocalTodo(id) {
  await runSqlAsync(`delete from todos where id = ?`, [id]);
}

export async function enqueueSync(action, payload) {
  const id = uuidv4();
  await runSqlAsync(`insert into sync_queue (id, action, payload, created_at) values (?,?,?,?)`, [id, action, JSON.stringify(payload), new Date().toISOString()]);
}

export async function getSyncQueue() {
  const res = await runSqlAsync(`select * from sync_queue order by datetime(created_at) asc`);
  const rows = [];
  for (let i=0;i<res.rows.length;i++) rows.push(res.rows.item(i));
  return rows;
}

export async function popSyncItem(id) {
  await runSqlAsync(`delete from sync_queue where id = ?`, [id]);
}
