import './App.css';
import Routess from './routes/routes';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';



function App() {
  return (
    <div className="App">
      <Router>
      <Routes>
        {Routess.map((route, index) => (
          <Route key={index} path={route.path} element={route.element} />
        ))}
      </Routes>
    </Router>
    </div>
  );
}

export default App;
