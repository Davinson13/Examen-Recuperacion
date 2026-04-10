import React, { useState, useEffect, FormEvent } from 'react';
import axios from 'axios';

// Definimos la estructura de la carta según la API de YGOPRODeck
interface Card {
  id: number;
  name: string;
  type: string;
  desc: string;
  card_images: { image_url: string }[];
}

const Yugioh: React.FC = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [search, setSearch] = useState('Mago Oscuro'); // Búsqueda por defecto
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchCards = async (query: string) => {
    if (!query) return;
    setLoading(true);
    setError('');
    
    try {
      // Hacemos la petición a la API pública (fname busca coincidencias parciales)
      const res = await axios.get(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${query}`);
      // Tomamos solo las primeras 12 para no saturar la pantalla
      setCards(res.data.data.slice(0, 12)); 
    } catch (err) {
      setError('No se encontraron cartas con ese nombre. Intenta buscar en inglés si no aparece.');
      setCards([]);
    } finally {
      setLoading(false);
    }
  };

  // Carga inicial para que la pantalla no esté vacía
  useEffect(() => {
    searchCards('Dark Magician'); 
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    searchCards(search);
  };

  return (
    <div className="bg-white rounded-3xl shadow-lg p-8 min-h-[80vh]">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-black text-blue-600">Yu-Gi-Oh! API</h1>
          <p className="text-gray-500 mt-1">Busca tus cartas favoritas en tiempo real</p>
        </div>
        
        {/* BUSCADOR */}
        <form onSubmit={handleSubmit} className="flex w-full md:w-auto gap-2">
          <input 
            type="text" 
            placeholder="Ej: Blue-Eyes White Dragon" 
            className="w-full md:w-72 p-3 bg-gray-100 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-lg shadow-blue-200">
            Buscar
          </button>
        </form>
      </div>

      {/* ESTADOS DE CARGA Y ERROR */}
      {loading && <div className="text-center text-xl font-bold text-gray-400 py-10 animate-pulse">Invocando cartas... ⏳</div>}
      {error && <div className="text-center text-red-500 font-bold bg-red-50 py-4 rounded-xl">{error}</div>}

      {/* CUADRÍCULA DE CARTAS (Grid) */}
      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {cards.map((card) => (
            <div key={card.id} className="bg-slate-50 rounded-2xl p-4 shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border border-slate-100 flex flex-col items-center">
              <img 
                src={card.card_images[0].image_url} 
                alt={card.name} 
                className="w-full h-auto object-contain rounded-lg mb-4"
                loading="lazy"
              />
              <h3 className="font-bold text-lg text-slate-800 text-center line-clamp-1" title={card.name}>{card.name}</h3>
              <span className="bg-indigo-100 text-indigo-800 text-xs px-3 py-1 rounded-full mt-2 font-semibold">
                {card.type}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Yugioh;