import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'contadorDiasPatricio';

function hoySinHora() {
  const fecha = new Date();
  fecha.setHours(0, 0, 0, 0);
  return fecha;
}

function diasEntre(fechaAnterior, fechaActual) {
  const msPorDia = 1000 * 60 * 60 * 24;
  return Math.floor((fechaActual - fechaAnterior) / msPorDia);
}

function cargarEstado() {
  const storage = localStorage.getItem(STORAGE_KEY);
  if (!storage) return { count: 16, lastDate: hoySinHora().toISOString() };

  try {
    const parsed = JSON.parse(storage);
    if (typeof parsed.count !== 'number' || typeof parsed.lastDate !== 'string') {
      return { count: 0, lastDate: hoySinHora().toISOString() };
    }
    return parsed;
  } catch {
    return { count: 0, lastDate: hoySinHora().toISOString() };
  }
}

function guardarEstado(estado) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
}

function calcularContador(actual) {
  const estado = cargarEstado();
  const ultimaFecha = new Date(estado.lastDate);
  const diasPaso = diasEntre(ultimaFecha, actual);
  if (diasPaso <= 0) {
    return estado;
  }
  return {
    count: estado.count + diasPaso,
    lastDate: actual.toISOString()
  };
}

export default function App() {
  const [estado, setEstado] = useState(() => calcularContador(hoySinHora()));

  useEffect(() => {
    guardarEstado(estado);
  }, [estado]);

  useEffect(() => {
    const intervalo = setInterval(() => {
      const nuevoEstado = calcularContador(hoySinHora());
      if (nuevoEstado.count !== estado.count) {
        setEstado(nuevoEstado);
      }
    }, 60_000);

    return () => clearInterval(intervalo);
  }, [estado]);

  const textoContador = useMemo(() => {
    return estado.count === 1 ? 'día' : 'días';
  }, [estado.count]);

  const reiniciar = () => {
    const nuevo = { count: 0, lastDate: hoySinHora().toISOString() };
    setEstado(nuevo);
  };

  return (
    <div className="app">
      <div className="card">
        <h1>Días sin que me llamen Patricio</h1>
        <div className="counter">{estado.count}</div>
        <p>Sigue sumando un día cada vez que pasa un día sin llamada.</p>
        <button onClick={reiniciar}>Reiniciar contador</button>
      </div>
    </div>
  );
}
