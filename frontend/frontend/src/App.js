import { useEffect, useState } from 'react';
import './App.css';

const API_BASE = 'http://localhost:5000/api/v1';
const TOKEN_KEY = 'taskAppToken';
const TASKS_KEY = 'taskAppTasks';

function App() {
  const [mode, setMode] = useState('login');
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    title: '',
    description: ''
  });
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem(TASKS_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if (token) {
      loadTasks();
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TASKS_KEY);
    }
  }, [token]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const register = async () => {
    setMessage('');
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || 'Registration failed');
      setMessage(data.msg || 'Registered successfully. You can now log in.');
      setMode('login');
      setForm((prev) => ({ ...prev, password: '' }));
    } catch (error) {
      setMessage(error.message);
    }
  };

  const login = async () => {
    setMessage('');
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || 'Login failed');
      setToken(data.token);
      setMessage('Logged in successfully');
      setForm((prev) => ({ ...prev, password: '' }));
    } catch (error) {
      setMessage(error.message);
    }
  };

  const addTask = async () => {
    setMessage('');
    if (!form.title || !form.description) {
      setMessage('Please enter both title and description.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: form.title,
          description: form.description
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || 'Could not add task');
      const nextTasks = [...tasks, data];
      setTasks(nextTasks);
      localStorage.setItem(TASKS_KEY, JSON.stringify(nextTasks));
      setForm((prev) => ({ ...prev, title: '', description: '' }));
      setMessage('Task added.');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const loadTasks = async () => {
    setMessage('');
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || 'Could not load tasks');
      setTasks(data);
      localStorage.setItem(TASKS_KEY, JSON.stringify(data));
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deleteTask = async (id) => {
    setMessage('');
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || 'Could not delete task');
      const nextTasks = tasks.filter((task) => task._id !== id);
      setTasks(nextTasks);
      localStorage.setItem(TASKS_KEY, JSON.stringify(nextTasks));
      setMessage(data.msg || 'Task deleted');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const logout = () => {
    setToken('');
    setTasks([]);
    setForm({ name: '', email: '', password: '', title: '', description: '' });
    setMessage('Logged out.');
  };

  return (
    <div className="App">
      <div className="card">
        <h1>Task Manager</h1>
        {message && <div className="message">{message}</div>}

        {!token ? (
          <>
            <div className="switch-row">
              <button
                className={mode === 'login' ? 'active' : ''}
                onClick={() => {
                  setMode('login');
                  setMessage('');
                }}
              >
                Login
              </button>
              <button
                className={mode === 'register' ? 'active' : ''}
                onClick={() => {
                  setMode('register');
                  setMessage('');
                }}
              >
                Register
              </button>
            </div>

            {mode === 'register' && (
              <>
                <label>Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                />
              </>
            )}

            <label>Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email"
            />
            <label>Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
            />

            {mode === 'login' ? (
              <button className="primary" onClick={login}>
                Login
              </button>
            ) : (
              <button className="primary" onClick={register}>
                Register
              </button>
            )}
          </>
        ) : (
          <>
            <div className="dashboard-header">
              <h2>Dashboard</h2>
              <button className="secondary" onClick={logout}>
                Logout
              </button>
            </div>

            <label>Task Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Title"
            />
            <label>Task Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Description"
            />
            <button className="primary" onClick={addTask}>
              Add Task
            </button>

            <h3>Your Tasks</h3>
            <ul className="task-list">
              {tasks.length === 0 ? (
                <li>No tasks yet.</li>
              ) : (
                tasks.map((task) => (
                  <li key={task._id}>
                    <div>
                      <strong>{task.title}</strong>
                      <p>{task.description}</p>
                    </div>
                    <button onClick={() => deleteTask(task._id)}>Delete</button>
                  </li>
                ))
              )}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
