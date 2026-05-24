import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './HeroSearch.css'; 

const cityToIATA = {
  // Europe
  london: 'LHR',
  paris: 'CDG',
  amsterdam: 'AMS',
  barcelona: 'BCN',
  berlin: 'BER',
  frankfurt: 'FRA',
  zurich: 'ZRH',
  geneva: 'GVA',
  lisbon: 'LIS',
  dublin: 'DUB',
  athens: 'ATH',
  rome: 'FCO',
  madrid: 'MAD',
  istanbul: 'IST',
  moscow: 'SVO',
  vienna: 'VIE',
  prague: 'PRG',
  budapest: 'BUD',
  warsaw: 'WAW',
  stockholm: 'ARN',
  copenhagen: 'CPH',
  helsinki: 'HEL',
  oslo: 'OSL',
  'geneva': 'GVA',
  cologne: 'CGN',
  munich: 'MUC',
  luxembourg: 'LUX',
  brussels: 'BRU',
  athens: 'ATH',
  
  // North America
  'new york': 'JFK',
  'los angeles': 'LAX',
  chicago: 'ORD',
  miami: 'MIA',
  'san francisco': 'SFO',
  seattle: 'SEA',
  denver: 'DEN',
  'las vegas': 'LAS',
  dallas: 'DFW',
  houston: 'IAH',
  boston: 'BOS',
  philadelphia: 'PHL',
  atlanta: 'ATL',
  phoenix: 'PHX',
  toronto: 'YYZ',
  vancouver: 'YVR',
  'mexico city': 'MEX',
  cancun: 'CUN',
  havana: 'HAV',
  
  // South America
  'buenos aires': 'EZE',
  'sao paulo': 'GRU',
  rio: 'GIG',
  lima: 'LIM',
  bogota: 'BOG',
  caracas: 'CCS',
  santiago: 'SCL',
  asuncion: 'ASU',
  montevideo: 'MDV',
  
  // Asia
  tokyo: 'HND',
  delhi: 'DEL',
  mumbai: 'BOM',
  bangalore: 'BLR',
  kolkata: 'CCU',
  dubai: 'DXB',
  'abu dhabi': 'AUH',
  doha: 'DOH',
  bangkok: 'BKK',
  singapore: 'SIN',
  'hong kong': 'HKG',
  shanghai: 'PVG',
  beijing: 'PEI',
  chengdu: 'CTU',
  seoul: 'ICN',
  busan: 'PUS',
  'phnom penh': 'PNH',
  hanoi: 'HAN',
  'ho chi minh': 'SGN',
  'kuala lumpur': 'KUL',
  manila: 'MNL',
  bangkok: 'BKK',
  'phuket': 'HKT',
  bali: 'DPS',
  jakarta: 'CGK',
  kabul: 'KBL',
  islamabad: 'ISB',
  karachi: 'KHI',
  lahore: 'LHE',
  
  // Africa
  cairo: 'CAI',
  'johannesburg': 'JNB',
  lagos: 'LOS',
  nairobi: 'NBO',
  addis: 'ADD',
  casablanca: 'CMN',
  algiers: 'ALG',
  tunis: 'TUN',
  accra: 'ACC',
  dakar: 'DSS',
  'cape town': 'CPT',
  
  // Oceania
  sydney: 'SYD',
  auckland: 'AKL',
  'fiji': 'SUV',
  
  // Middle East
  istanbul: 'IST',
  ankara: 'ANK',
  beirut: 'BEY',
  amman: 'AMM',
  damascus: 'DAM',
  baghdad: 'BGW',
  tehran: 'IKA',
  riyadh: 'RYD',
  jeddah: 'JED',
};

const HeroSearch = () => {
  const navigate = useNavigate();
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [date, setDate] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    const fromCode = cityToIATA[fromCity.trim().toLowerCase()];
    const toCode = cityToIATA[toCity.trim().toLowerCase()];

    if (!fromCode || !toCode) {
      alert('Please enter valid cities (e.g., London, Paris, Tokyo)');
      return;
    }

    navigate(`/results?from=${fromCode}&to=${toCode}&date=${date}`);
  };

  return (
    <div className="hero-container">
      <h1>Fly with harsha flights</h1>
      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="From (e.g., London)"
          value={fromCity}
          onChange={(e) => setFromCity(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="To (e.g., Paris)"
          value={toCity}
          onChange={(e) => setToCity(e.target.value)}
          required
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
        <button type="submit">Search Flights</button>
      </form>

      <footer className="hero-footer">
        © {new Date().getFullYear()} harsha flights. All rights reserved.
      </footer>
    </div>
  );
};

export default HeroSearch;
