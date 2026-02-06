import React from 'react';
import '../styles/component1.css';
import { useNavigate } from 'react-router-dom';

function Component1({title}){
    const navigate = useNavigate();
    return(
        <div>
        <div className="main-navbar">
            <div className = "navbar">
                <div className="buttons">
                    <button className="btn" onClick={() => navigate('/home')} >Home</button>
                    <button className = "btn" onClick={() => navigate('/about')}>About</button>
                    <button className = "btn" onClick={() => navigate('/guide')}>Guide</button>
                </div>
                <h1 style={{Marginleft:400}}>{title}</h1>
            </div>
        </div>
        </div>
    );
}

export default Component1;