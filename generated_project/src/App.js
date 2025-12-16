import React, { createContext, useState, useContext, useEffect } from 'react';
import AuthService from './services/AuthService';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import { Container, Row, Col, Alert } from 'react-bootstrap';

export const AuthContext = createContext();
export const TaskContext = createContext();

const App = () => {
  const [authStatus, setAuthStatus] = useState({
    isAuthenticated: false,
    user: null,
    error: null,
  });

  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        const user = await AuthService.checkLogin();
        if (user) {
          setAuthStatus({ isAuthenticated: true, user, error: null });
        }
      } catch (error) {
        setAuthStatus({ isAuthenticated: false, user: null, error });
      }
    };

    checkAuthentication();
  }, []);

  const login = async (credentials) => {
    try {
      const user = await AuthService.login(credentials);
      setAuthStatus({ isAuthenticated: true, user, error: null });
    } catch (error) {
      setAuthStatus({ isAuthenticated: false, user: null, error });
    }
  };

  const register = async (userData) => {
    try {
      await AuthService.register(userData);
      // Optionally, auto-login after registration or show a success message
    } catch (error) {
      setAuthStatus({ isAuthenticated: false, user: null, error });
    }
  };

  const logout = async () => {
    try {
      await AuthService.logout();
      setAuthStatus({ isAuthenticated: false, user: null, error: null });
      setTasks([]);
    } catch (error) {
      setAuthStatus({ isAuthenticated: false, user: null, error });
    }
  };

  const addTask = (task) => {
    setTasks([...tasks, task]);
  };

  const deleteTask = (taskId) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };

  return (
    <AuthContext.Provider value={{ authStatus, login, register, logout }}>
      <TaskContext.Provider value={{ tasks, addTask, deleteTask }}>
        <Container fluid className="App">
          {authStatus.isAuthenticated ? (
            <Row className="mt-3">
              <Col xs={12} md={8}>
                <TaskList />
              </Col>
              <Col xs={12} md={4}>
                <TaskForm />
              </Col>
            </Row>
          ) : (
            <Row>
              <Col>
                {authStatus.error && (
                  <Alert variant="danger">{authStatus.error.message}</Alert>
                )}
                <h1 className="text-center mt-5">Please log in or register to manage tasks</h1>
                {/* Authentication forms or components can be placed here */}
              </Col>
            </Row>
          )}
        </Container>
      </TaskContext.Provider>
    </AuthContext.Provider>
  );
};

export default App;