import './estilos/index.css';
import { createRoot } from 'react-dom/client'; import { useState } from 'react';
import Viva from './pos/escenas/Viva';
const q = new URLSearchParams(location.search); const tel = q.has('tel');
if (q.has('noche')) document.documentElement.dataset.theme = 'dark';
function P() { const [k, setK] = useState(q.get('k') || 'mesas'); return <div style={{ width: tel ? 340 : 980, margin: 'auto' }}><Viva id={k} alNavegar={setK} telefono={tel} demuestra={q.has('g')} limpia /></div>; }
createRoot(document.getElementById('r')).render(<P />);
