import {Routes, Route} from 'react-router-dom';
import App from '../App';
import About from '../about';
import Home from '../home';
import Component1 from '../components/header';
import Login from '../login_page/Login';
import Signup from '../signup_page/Signup';
import Lostpage from '../lostpage';
import Foundpage from '../foundpage';
import Profile from '../profilepage';
import Dashboard from '../dashboard';
import ProtectedRoute from './ProtectedRoute';
import Guide from '../guide';

const Routess = [
{
    path:'/',
    element:<Login />
},
{
    path: '/about',
    element: <About />
}
,
{
    path:'/signup',
    element: <Signup />
},
{
    path: '/home',
        element: (
      <ProtectedRoute>
        <Home />
      </ProtectedRoute>
    )
}
,
{
    path: '/guide',
    element: <Guide />
}
,
{
    path: '/lost',
        element: (
      <ProtectedRoute>
        <Lostpage />
      </ProtectedRoute>
    )
},
{
    path: '/found',
        element: (
      <ProtectedRoute>
        <Foundpage />
      </ProtectedRoute>
    )

},
{
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    )
}]

export default Routess;