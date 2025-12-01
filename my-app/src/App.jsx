// src/App.jsx

import { Route, Routes, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import WishOB from "./pages/WishOB";
import Edit from "./pages/Edit";
import Header from "./component/Header";
import Search from "./pages/Search";
import './App.css';

const Button = () => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/");
  };

  return (
    <button
      onClick={handleClick}
      style={{
        padding: "10px 20px",
        fontSize: "16px",
        cursor: "pointer",
        outline: "none",
        border: "2px solid green",
        borderRadius: "4px",
        marginTop: "16px",
        marginBottom: "16px",
      }}
    >
      Go to Home
    </button>
  );
};

const App = () => (
  <div style={{ textAlign: "center" }}>
    <Header />
    <Button />
    <Routes>
      <Route path="/" element={<div>Welcome to the Home page</div>} />
      <Route path="/login" element={<Login />} />
      <Route path="/wishob" element={<WishOB />} />
      <Route path="/edit" element={<Edit />} />
      <Route path="/search" element={<Search />} />
    </Routes>
  </div>
);

export default App;