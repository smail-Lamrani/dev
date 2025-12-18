import React from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './store';
import AuthService from './services/AuthService';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import LoginRegisterForm from './components/LoginRegisterForm';
import { Container, Row, Col, Alert } from 'react-bootstrap';
import { AuthContext } from './context/AuthContext';

const App = () => {
  const checkAuthentication = async () => {
    try {
      const user = await AuthService.checkLogin();
      return { isAuthenticated: !!user, user };
    } catch (error) {
      return { isAuthenticated: false, user: null };
    }
  };

  const [authStatus, setAuthStatus] = React.useState(checkAuthentication);

  const authenticate = async (method, credentialsOrData) => {
    let response;
    if (method === 'login') {
      response = await AuthService.login(credentialsOrData);
    } else if (method === 'register') {
      response = await AuthService.register(credentialsOrData);
    }
    setAuthStatus({ isAuthenticated: true, user: response.user, error: null });
  };

  const unauthenticate = async () => {
    try {
      await AuthService.logout();
      setAuthStatus({ isAuthenticated: false, user: null, error: null });
    } catch (error) {
      setAuthStatus({ isAuthenticated: false, user: null, error });
    }
  };

  return (
    <Provider store={store}>
      <AuthContext.Provider value={{ authStatus, authenticate, unauthenticate }}>
        <Router>
          <Container fluid className="App">
            {authStatus.isAuthenticated ? (
              <>
                <Switch>
                  <Route path="/" exact>
                    <Redirect to="/tasks" />
                  </Route>
                  <Route path="/tasks">
                    <Row className="mt-3">
                      <Col xs={12} md={8}>
                        <TaskList />
                      </Col>
                      <Col xs={12} md={4}>
                        <TaskForm />
                      </Col>
                    </Row>
                  </Route>
                  {/* Add more routes here */}
                </Switch>
              </>
            ) : (
              <Row>
                <Col>
                  {authStatus.error && (
                    <Alert variant="danger">{authStatus.error.message}</Alert>
                  )}
                  <h1 className="text-center mt-5">Please log in or register to manage tasks</h1>
                  <LoginRegisterForm onSuccess={authenticate} />
                </Col>
              </Row>
            )}
          </Container>
        </Router>
      </AuthContext.Provider>
    </Provider>
  );
};

export default App;