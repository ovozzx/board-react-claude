import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import BoardList from './pages/BoardList';
import BoardDetail from './pages/BoardDetail';
import BoardWrite from './pages/BoardWrite';
import BoardEdit from './pages/BoardEdit';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <div className="container">
          <Routes>
            <Route path="/" element={<BoardList />} />
            <Route path="/boards/write" element={<BoardWrite />} />
            <Route path="/boards/:id" element={<BoardDetail />} />
            <Route path="/boards/:id/edit" element={<BoardEdit />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
