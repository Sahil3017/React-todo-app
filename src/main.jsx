import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // Yahan sirf BrowserRouter chahiye
import './index.css'
import App from './App.jsx'
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from "./context/ThemeContext";
import { GoogleOAuthProvider } from '@react-oauth/google';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId="1047920753970-lftjurnnepemttdcj3sff0eg1sb6f9g9.apps.googleusercontent.com">
    <ThemeProvider>
      <BrowserRouter>
        {/* Toaster poori app mein messages dikhane ke liye */}
        <Toaster position="top-center" reverseOrder={false} />
        
        {/* 👇 YAHAN HAI ASLI JADU! Ab sirf App load hoga, aur routes App ke andar chalenge */}
        <App /> 
        
      </BrowserRouter>
    </ThemeProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
)