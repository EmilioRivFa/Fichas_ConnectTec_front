import { useState, useEffect } from 'react';
import axios from 'axios';
import { Server, User, KeyRound, Wifi, Timer, Printer, LogIn, Hash, Inbox, PlusCircle } from 'lucide-react';
import './App.css';

function App() {
  const [isLogged, setIsLogged] = useState(false);
  const [credentials, setCredentials] = useState({ ip: '', user: '', password: '' });
  
  const [timeLimit, setTimeLimit] = useState('01:00:00');
  const [quantity, setQuantity] = useState(1);
  
  const [generatedVouchers, setGeneratedVouchers] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState('generate'); 

  const API_URL = 'http://localhost:3001/api';

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_URL}/connect`, credentials);
      setIsLogged(true);
    } catch (error) {
      alert('Error de conexión. Verifica la IP y credenciales.');
    }
    setLoading(false);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...credentials, timeLimit, quantity };
      const response = await axios.post(`${API_URL}/vouchers/generate`, payload);
      if (response.data.vouchers) {
        setGeneratedVouchers(response.data.vouchers);
      }
    } catch (error) {
      alert('Error al generar las fichas.');
    }
    setLoading(false);
  };

  const fetchInventory = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/vouchers/list`, credentials);
      setGeneratedVouchers(response.data.vouchers);
      if (!isSilent) setCurrentView('inventory');
    } catch (error) {
      if (!isSilent) alert('Error al leer el inventario del router.');
    }
    if (!isSilent) setLoading(false);
  };

  useEffect(() => {
    let interval;
    if (currentView === 'inventory' && isLogged) {
      interval = setInterval(() => {
        fetchInventory(true); 
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [currentView, isLogged, credentials]);

  const handlePrint = () => {
    window.print();
  };

  const resetView = () => {
    setGeneratedVouchers([]);
    setCurrentView('generate');
  };

  const formatTimeText = (timeStr) => {
    const map = {
      '00:10:00': '10 Minutos',
      '00:20:00': '20 Minutos',
      '01:00:00': '1 Hora',
      '02:00:00': '2 Horas',
      '03:00:00': '3 Horas',
      '08:00:00': '8 Horas'
    };
    return map[timeStr] || timeStr;
  };

  return (
    <div className="app-wrapper">
      <div className="pro-card">
        
        <div className="brand-header">
          <h1 className="brand-title">Connect<span>Tec</span></h1>
          <p className="brand-slogan">En ConnectTec Mejoramos tu conexion, desarrollamos tu vision</p>
        </div>

        {!isLogged ? (
          <form onSubmit={handleLogin}>
            <div className="input-group">
              <Server className="input-icon" size={20} />
              <input type="text" className="pro-input" placeholder="IP del MikroTik (ej. 192.168.88.1)" 
                onChange={e => setCredentials({...credentials, ip: e.target.value})} required />
            </div>
            <div className="input-group">
              <User className="input-icon" size={20} />
              <input type="text" className="pro-input" placeholder="Usuario administrador" 
                onChange={e => setCredentials({...credentials, user: e.target.value})} required />
            </div>
            <div className="input-group">
              <KeyRound className="input-icon" size={20} />
              <input type="password" className="pro-input" placeholder="Contraseña del router" 
                onChange={e => setCredentials({...credentials, password: e.target.value})} />
            </div>
            
            <button type="submit" className="pro-button" disabled={loading}>
              <LogIn size={20} />
              {loading ? 'Verificando...' : 'Ingresar al Sistema'}
            </button>
          </form>
        ) : (
          <div>
            {generatedVouchers.length === 0 && (
              <div style={{ display: 'flex', gap: '10px', marginBottom: '25px' }}>
                <button 
                  onClick={resetView} 
                  className={`pro-button ${currentView === 'generate' ? '' : 'secondary-btn'}`}
                  style={{ marginTop: 0 }}>
                  <PlusCircle size={18} /> Crear
                </button>
                <button 
                  onClick={() => fetchInventory(false)} 
                  className={`pro-button ${currentView === 'inventory' ? '' : 'secondary-btn'}`}
                  style={{ marginTop: 0 }}>
                  <Inbox size={18} /> Disponibles
                </button>
              </div>
            )}

            {generatedVouchers.length === 0 && currentView === 'generate' ? (
              <form onSubmit={handleGenerate}>
                <div className="input-group">
                  <Timer className="input-icon" size={20} />
                  <select className="pro-select" value={timeLimit} onChange={e => setTimeLimit(e.target.value)}>
                    <option value="00:10:00">Ficha de 10 Minutos</option>
                    <option value="00:20:00">Ficha de 20 Minutos</option>
                    <option value="01:00:00">Ficha de 1 Hora</option>
                    <option value="02:00:00">Ficha de 2 Horas</option>
                    <option value="03:00:00">Ficha de 3 Horas</option>
                    <option value="08:00:00">Ficha de 8 Horas</option>
                  </select>
                </div>

                <div className="input-group">
                  <Hash className="input-icon" size={20} />
                  <input type="number" className="pro-input" placeholder="Cantidad de fichas" 
                    min="1" max="100" value={quantity}
                    onChange={e => setQuantity(e.target.value)} required />
                </div>

                <button type="submit" className="pro-button" disabled={loading}>
                  <Wifi size={20} />
                  {loading ? 'Generando en MikroTik...' : `Generar ${quantity} Ficha(s)`}
                </button>
              </form>
            ) : null}

            {generatedVouchers.length > 0 && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <h3 style={{ color: 'var(--primary-blue)', margin: '0' }}>
                    {currentView === 'inventory' ? `Fichas Disponibles: ${generatedVouchers.length}` : 'Fichas Generadas'}
                  </h3>
                  {currentView === 'inventory' && (
                    <span style={{ fontSize: '12px', color: 'var(--primary-green)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <span style={{ width: '8px', height: '8px', backgroundColor: 'var(--primary-green)', borderRadius: '50%', display: 'inline-block', animation: 'pulse 2s infinite' }}></span>
                      En vivo
                    </span>
                  )}
                </div>
                <div className="tickets-grid">
                  {generatedVouchers.map((voucher, index) => (
                    <div key={index} className="ticket-container">
                      <div className="ticket-header">
                        ConnectTec Wi-Fi
                      </div>
                      <div className="ticket-row">
                        <span className="ticket-label">User:</span>
                        <span className="ticket-value">{voucher.usuario}</span>
                      </div>
                      <div className="ticket-row">
                        <span className="ticket-label">Pass:</span>
                        <span className="ticket-value">{voucher.password}</span>
                      </div>
                      <div className="ticket-row">
                        <span className="ticket-label">Tiempo:</span>
                        <span className="ticket-value time-value">{formatTimeText(voucher.tiempo)}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <button onClick={handlePrint} className="pro-button print-btn" style={{marginTop: '20px'}}>
                  <Printer size={20} />
                  Imprimir
                </button>
                <button onClick={resetView} className="pro-button secondary-btn">
                  Volver al Panel
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;