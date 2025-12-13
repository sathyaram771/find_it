import {Routes, Route} from 'react-router-dom';
import App from '../App';
import About from '../newpage';
import Home from '../home';
import Component1 from '../components/component1';
import Login from '../login_page/Login';
import Signup from '../signup_page/Signup';
import Lostpage from '../lostpage';
import Foundpage from '../foundpage';
import Profile from '../profilepage';

const Routess = [
{
    path:'/',
    element:<Login />
},
{
    path: '/about',
    element:<About />
},
{
    path:'/signup',
    element: <Signup />
},
{
    path: '/home',
    element: <Home />
}
,
{
    path: '/lost',
    element: <Lostpage />
},
{
    path: '/found',
    element: <Foundpage />

},
{
    path: '/profile',
    element: <Profile />
}]

export default Routess;