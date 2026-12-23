import './estilos/index.css';
import { createRoot } from 'react-dom/client'; import { useState } from 'react';
import Viva from './pos/escenas/Viva'; import Giro from './pos/escenas/giros';
const q = new URLSearchParams(location.search); const tel = q.has('tel');
if (q.has('noche')) document.documentElement.dataset.theme = 'dark';
function P() { const [k, setK] = useState(q.get('k') || 'mesas'); return <div style={{ width: tel ? 340 : 980, margin: 'auto' }}>{q.get('giro') ? <Giro id={q.get('giro')} telefono={tel} demuestra={q.has('g')} /> : <Viva id={k} alNavegar={setK} telefono={tel} demuestra={q.has('g')} limpia />}</div>; }
createRoot(document.getElementById('r')).render(<P />);
