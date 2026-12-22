import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

// No StrictMode: the chaos engine drives timers and DOM positions directly,
// and double-mounting would restart the animation on load in dev.
createRoot(document.getElementById('root')).render(<App />);
