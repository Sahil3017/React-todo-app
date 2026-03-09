import { useState } from 'react';
import './App.css';

function App() {
  const [todolist, setTodolist] = useState([]); 
  
  // 1. Nayi State theme ke liye (By default 'light' rakhenge)
  const [theme, setTheme] = useState('light');

  // 2. Theme badalne ka function
  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
    } else {
      setTheme('light');
    }
  };

  let saveToDoList = (event) => {
    event.preventDefault();
    let toname = event.target.toname.value;
    
    if (toname.trim() === "") {
      alert("Please enter a task name before saving.");
      return; 
    }

    if(!todolist.includes(toname)){
      let finalToDoList = [...todolist, toname];
      setTodolist(finalToDoList);
    } else {
      alert("ToDo name Already exists...");
    }
  };

  let list = todolist.map((value, index) => {
    return (
      <ToDoListItems value={value} key={index} indexNumber={index}
       todolist={todolist}
       setTodolist={setTodolist}
      />
    )
  });

  return(
    /* 3. Sabse bahar wale div par `theme` ki class lagayenge taaki poora page change ho */
    <div className={`app-container ${theme}`}>
      
      {/* 4. Tera Naya Header */}
      <header className="app-header">
        <h2>My Tasks</h2>
        <button onClick={toggleTheme} className="theme-toggle-btn">
          {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
        </button>
      </header>

      {/* Baaki tera purana code waisa hi rahega */}
      <div className="main-content">
        <h1>ToDoList</h1>
        <form onSubmit={saveToDoList}>
          <input type="text" name='toname' /> 
          <button>Save</button>
        </form>
      </div>
      <div className='outerDiv'>
        <ul>
            {list}
        </ul>
      </div>
      
    </div>
  );
} 
export default App;

function ToDoListItems({ value, indexNumber, todolist, setTodolist }) {
  const [status, setStatus] = useState(false);
  let deleteRow = () => {
    let finalData = todolist.filter((v,i)=>i!==indexNumber);
    setTodolist(finalData);
  }
  let checkStatus = () => {
    setStatus(!status);
  }
  return(
    <li className={(status) ? "complete" : ""} onClick={checkStatus}> 
      {indexNumber+1}. {value} <span onClick={deleteRow}>&times;</span>
    </li>
  )
}