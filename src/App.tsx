import React, { useEffect, useState, useCallback } from 'react';
import './App.css';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newTodo, setNewTodo] = useState('');
  const [search, setSearch] = useState('');
  const [sortAlpha, setSortAlpha] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchTodos = useCallback(() => {
    setLoading(true);
    fetch('/api/todos')
      .then((res) => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then((data) => {
        setTodos(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const addTodo = () => {
    if (!newTodo.trim()) return;
    fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTodo, completed: false }),
    })
      .then((res) => res.json())
      .then(() => {
        setNewTodo('');
        fetchTodos();
      })
      .catch((err) => setError(err.message));
  };

  const deleteTodo = (id: number) => {
    fetch(`/api/todos/${id}`, { method: 'DELETE' })
      .then(() => fetchTodos())
      .catch((err) => setError(err.message));
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  const saveEdit = () => {
    if (!editTitle.trim() || editingId === null) return;
    fetch(`/api/todos/${editingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: editTitle }),
    })
      .then(() => {
        setEditingId(null);
        setEditTitle('');
        fetchTodos();
      })
      .catch((err) => setError(err.message));
  };

  const toggleComplete = (todo: Todo) => {
    fetch(`/api/todos/${todo.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !todo.completed }),
    })
      .then(() => fetchTodos())
      .catch((err) => setError(err.message));
  };

  const filteredTodos = todos.filter((todo) =>
    todo.title.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const displayedTodos = sortAlpha
    ? [...filteredTodos].sort((a, b) => a.title.localeCompare(b.title))
    : filteredTodos;

  return (
    <div className="app">
      <h1 className="title">Todo List</h1>

      <div className="controls">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="New todo..."
          className="input"
        />
        <button onClick={addTodo} className="btn btn-add">Add</button>
      </div>

      <div className="controls">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search todos..."
          className="input"
        />
        <button
          onClick={() => setSortAlpha(!sortAlpha)}
          className={`btn ${sortAlpha ? 'btn-active' : 'btn-sort'}`}
        >
          {sortAlpha ? 'Sorted A-Z' : 'Sort A-Z'}
        </button>
      </div>

      {loading ? (
        <p className="loading">Loading...</p>
      ) : error ? (
        <p className="error">Error: {error}</p>
      ) : (
        <ul className="todo-list">
          {displayedTodos.map((todo) => (
            <li
              key={todo.id}
              className={`todo-item ${todo.completed ? 'completed' : ''}`}
            >
              {editingId === todo.id ? (
                <>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="input input-edit"
                  />
                  <button onClick={saveEdit} className="btn btn-save">Save</button>
                  <button onClick={() => setEditingId(null)} className="btn btn-cancel">Cancel</button>
                </>
              ) : (
                <>
                  <span className="todo-id">{todo.id}</span>
                  <span
                    className="todo-title"
                    onClick={() => toggleComplete(todo)}
                  >
                    {todo.title}
                  </span>
                  <span className="todo-status">
                    {todo.completed ? 'Done' : 'Pending'}
                  </span>
                  <button onClick={() => startEdit(todo)} className="btn btn-edit">Edit</button>
                  <button onClick={() => deleteTodo(todo.id)} className="btn btn-delete">Delete</button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
