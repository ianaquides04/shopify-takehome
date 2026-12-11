import { useEffect, useState } from 'react';

function App() {
  const [apiStatus, setApiStatus] = useState('Checking connection...');

  useEffect(() => {
    fetch('http://localhost:3001/api/health')
      .then((response) => response.json())
      .then((data) => {
        setApiStatus(data.message);
      })
      .catch(() => {
        setApiStatus('Unable to connect to backend.');
      });
  }, []);

  return (
    <div style={{ padding: '40px', fontFamily: 'Arial, sans-serif' }}>
      <h1>ODD — The Uncommon Department</h1>
      <h2>Admin Dashboard</h2>

      <p>Backend connection:</p>
      <p>{apiStatus}</p>
    </div>
  );
}

export default App;