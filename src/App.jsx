import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  Trophy,
  Flag,
  Send,
  Users,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  Plus,
  Trash2,
  Unlock,
  Award,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Save,
  Clock,
  SlidersHorizontal,
  UserCircle,
  LogOut,
  Mail,
  KeyRound,
  Camera,
  Check,
} from 'lucide-react';

// --- CONFIGURACIÓN E INICIALIZACIÓN DE FIREBASE (F1UM CABA) ---
const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCJniw54nJYfN1cihR8sbPtzsOJumFZfVI',
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'f1um-caba.firebaseapp.com',
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'f1um-caba',
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'f1um-caba.firebasestorage.app',
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '493262365071',
        appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:493262365071:web:57045c92c61e57c9d3ebfa',
        measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-GDWNWT5J6Q',
      };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'prode-f1-default';

// Reemplazá este mail por el tuyo real (en minúsculas) para ser el único Admin
const ADMIN_EMAILS = ['daniloydante11@gmail.com'];

// --- EQUIPOS Y PILOTOS F1 2026 CON COLORES OFICIALES ---
const F1_TEAMS = [
  { id: 'ferrari', name: 'Ferrari', color: '#E8002D', text: 'text-red-400', bg: 'bg-[#E8002D]/15', border: 'border-[#E8002D]/40' },
  { id: 'mclaren', name: 'McLaren', color: '#FF8000', text: 'text-orange-400', bg: 'bg-[#FF8000]/15', border: 'border-[#FF8000]/40' },
  { id: 'redbull', name: 'Red Bull', color: '#3671C6', text: 'text-blue-400', bg: 'bg-[#3671C6]/15', border: 'border-[#3671C6]/40' },
  { id: 'mercedes', name: 'Mercedes', color: '#27F4D2', text: 'text-teal-300', bg: 'bg-[#27F4D2]/15', border: 'border-[#27F4D2]/40' },
  { id: 'astonmartin', name: 'Aston Martin', color: '#229971', text: 'text-emerald-400', bg: 'bg-[#229971]/15', border: 'border-[#229971]/40' },
  { id: 'williams', name: 'Williams', color: '#64C4FF', text: 'text-sky-400', bg: 'bg-[#64C4FF]/15', border: 'border-[#64C4FF]/40' },
  { id: 'alpine', name: 'Alpine', color: '#FF87BC', text: 'text-pink-400', bg: 'bg-[#FF87BC]/15', border: 'border-[#FF87BC]/40' },
  { id: 'rb', name: 'Racing Bulls', color: '#6692FF', text: 'text-indigo-400', bg: 'bg-[#6692FF]/15', border: 'border-[#6692FF]/40' },
  { id: 'haas', name: 'Haas', color: '#B6BABD', text: 'text-zinc-300', bg: 'bg-zinc-500/15', border: 'border-zinc-500/40' },
  { id: 'audi', name: 'Audi / Sauber', color: '#52E252', text: 'text-lime-400', bg: 'bg-[#52E252]/15', border: 'border-[#52E252]/40' },
  { id: 'cadillac', name: 'Cadillac', color: '#EAB308', text: 'text-yellow-400', bg: 'bg-yellow-500/15', border: 'border-yellow-500/40' },
];

const F1_DRIVERS_2026 = [
  'Kimi Antonelli',
  'George Russell',
  'Lewis Hamilton',
  'Charles Leclerc',
  'Max Verstappen',
  'Isack Hadjar',
  'Lando Norris',
  'Oscar Piastri',
  'Liam Lawson',
  'Arvid Lindblad',
  'Pierre Gasly',
  'Franco Colapinto',
  'Oliver Bearman',
  'Rafael Camara',
  'Gabriel Bortoleto',
  'Nico Hülkenberg',
  'Carlos Sainz',
  'Alexander Albon',
  'Fernando Alonso',
  'Lance Stroll',
  'Valtteri Bottas',
  'Sergio Pérez',
];

const DEFAULT_TEAM_LINEUPS_2026 = [
  { team: 'Mercedes', drivers: ['Kimi Antonelli', 'George Russell'] },
  { team: 'Ferrari', drivers: ['Lewis Hamilton', 'Charles Leclerc'] },
  { team: 'Red Bull', drivers: ['Max Verstappen', 'Isack Hadjar'] },
  { team: 'McLaren', drivers: ['Lando Norris', 'Oscar Piastri'] },
  { team: 'Racing Bulls', drivers: ['Liam Lawson', 'Arvid Lindblad'] },
  { team: 'Alpine', drivers: ['Pierre Gasly', 'Franco Colapinto'] },
  { team: 'Haas', drivers: ['Oliver Bearman', 'Rafael Camara'] },
  { team: 'Audi', drivers: ['Gabriel Bortoleto', 'Nico Hülkenberg'] },
  { team: 'Williams', drivers: ['Carlos Sainz', 'Alexander Albon'] },
  { team: 'Aston Martin', drivers: ['Fernando Alonso', 'Lance Stroll'] },
  { team: 'Cadillac', drivers: ['Valtteri Bottas', 'Sergio Pérez'] },
];

const NUMBERS_1_TO_22 = Array.from({ length: 22 }, (_, i) => String(i + 1));

const CALENDAR_2027 = [
  {
    id: 'cal-2027-aus',
    round: 1,
    gp: 'GP de Australia',
    countryCode: 'AU',
    flag: '🇦🇺',
    circuit: 'Albert Park, Melbourne',
    dates: '5 - 7 Mar 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 02:00 · Carrera Dom 01:00',
  },
  {
    id: 'cal-2027-chn',
    round: 2,
    gp: 'GP de China',
    countryCode: 'CN',
    flag: '🇨🇳',
    circuit: 'Circuito Internacional de Shanghái',
    dates: '19 - 21 Mar 2027',
    sprint: true,
    scheduleART: 'Sprint Sáb 00:00 · Carrera Dom 04:00',
  },
  {
    id: 'cal-2027-jpn',
    round: 3,
    gp: 'GP de Japón',
    countryCode: 'JP',
    flag: '🇯🇵',
    circuit: 'Suzuka International Racing Course',
    dates: '2 - 4 Abr 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 03:00 · Carrera Dom 02:00',
  },
  {
    id: 'cal-2027-bhr',
    round: 4,
    gp: 'GP de Bahréin',
    countryCode: 'BH',
    flag: '🇧🇭',
    circuit: 'Circuito Internacional de Bahréin',
    dates: '16 - 18 Abr 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 12:00 · Carrera Dom 12:00',
  },
  {
    id: 'cal-2027-sau',
    round: 5,
    gp: 'GP de Arabia Saudita',
    countryCode: 'SA',
    flag: '🇸🇦',
    circuit: 'Circuito de la Corniche de Yeda',
    dates: '23 - 25 Abr 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 14:00 · Carrera Dom 14:00',
  },
  {
    id: 'cal-2027-mia',
    round: 6,
    gp: 'GP de Miami',
    countryCode: 'US',
    flag: '🇺🇸',
    circuit: 'Autódromo Internacional de Miami',
    dates: '7 - 9 May 2027',
    sprint: true,
    scheduleART: 'Sprint Sáb 14:00 · Carrera Dom 17:00',
  },
  {
    id: 'cal-2027-can',
    round: 7,
    gp: 'GP de Canadá',
    countryCode: 'CA',
    flag: '🇨🇦',
    circuit: 'Circuito Gilles Villeneuve',
    dates: '21 - 23 May 2027',
    sprint: true,
    scheduleART: 'Sprint Sáb 14:00 · Carrera Dom 15:00',
  },
  {
    id: 'cal-2027-mon',
    round: 8,
    gp: 'GP de Mónaco',
    countryCode: 'MC',
    flag: '🇲🇨',
    circuit: 'Circuito de Mónaco',
    dates: '4 - 6 Jun 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 11:00 · Carrera Dom 10:00',
  },
  {
    id: 'cal-2027-esp',
    round: 9,
    gp: 'GP de Barcelona-Cataluña',
    countryCode: 'ES',
    flag: '🇪🇸',
    circuit: 'Circuit de Barcelona-Catalunya',
    dates: '18 - 20 Jun 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 11:00 · Carrera Dom 10:00',
  },
  {
    id: 'cal-2027-aut',
    round: 10,
    gp: 'GP de Austria',
    countryCode: 'AT',
    flag: '🇦🇹',
    circuit: 'Red Bull Ring',
    dates: '2 - 4 Jul 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 11:00 · Carrera Dom 10:00',
  },
  {
    id: 'cal-2027-gbr',
    round: 11,
    gp: 'GP de Gran Bretaña',
    countryCode: 'GB',
    flag: '🇬🇧',
    circuit: 'Silverstone',
    dates: '16 - 18 Jul 2027',
    sprint: true,
    scheduleART: 'Sprint Sáb 12:30 · Carrera Dom 11:00',
  },
  {
    id: 'cal-2027-bel',
    round: 12,
    gp: 'GP de Bélgica',
    countryCode: 'BE',
    flag: '🇧🇪',
    circuit: 'Spa-Francorchamps',
    dates: '30 Jul - 1 Ago 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 11:00 · Carrera Dom 10:00',
  },
  {
    id: 'cal-2027-hun',
    round: 13,
    gp: 'GP de Hungría',
    countryCode: 'HU',
    flag: '🇭🇺',
    circuit: 'Hungaroring',
    dates: '6 - 8 Ago 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 11:00 · Carrera Dom 10:00',
  },
  {
    id: 'cal-2027-ned',
    round: 14,
    gp: 'GP de Países Bajos',
    countryCode: 'NL',
    flag: '🇳🇱',
    circuit: 'Circuit Zandvoort',
    dates: '20 - 22 Ago 2027',
    sprint: true,
    scheduleART: 'Sprint Sáb 11:00 · Carrera Dom 10:00',
  },
  {
    id: 'cal-2027-ita',
    round: 15,
    gp: 'GP de Italia',
    countryCode: 'IT',
    flag: '🇮🇹',
    circuit: 'Autodromo Nazionale Monza',
    dates: '3 - 5 Sep 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 11:00 · Carrera Dom 10:00',
  },
  {
    id: 'cal-2027-mad',
    round: 16,
    gp: 'GP de Madrid',
    countryCode: 'ES',
    flag: '🇪🇸',
    circuit: 'IFEMA Madrid Circuit',
    dates: '10 - 12 Sep 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 11:00 · Carrera Dom 10:00',
  },
  {
    id: 'cal-2027-aze',
    round: 17,
    gp: 'GP de Azerbaiyán',
    countryCode: 'AZ',
    flag: '🇦🇿',
    circuit: 'Circuito Urbano de Bakú',
    dates: '24 - 26 Sep 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 09:00 · Carrera Dom 08:00',
  },
  {
    id: 'cal-2027-sin',
    round: 18,
    gp: 'GP de Singapur',
    countryCode: 'SG',
    flag: '🇸🇬',
    circuit: 'Marina Bay Street Circuit',
    dates: '8 - 10 Oct 2027',
    sprint: true,
    scheduleART: 'Sprint Sáb 09:30 · Carrera Dom 09:00',
  },
  {
    id: 'cal-2027-usa',
    round: 19,
    gp: 'GP de Estados Unidos',
    countryCode: 'US',
    flag: '🇺🇸',
    circuit: 'Circuito de las Américas',
    dates: '22 - 24 Oct 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 18:00 · Carrera Dom 16:00',
  },
  {
    id: 'cal-2027-mex',
    round: 20,
    gp: 'GP de México',
    countryCode: 'MX',
    flag: '🇲🇽',
    circuit: 'Autódromo Hermanos Rodríguez',
    dates: '29 - 31 Oct 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 18:00 · Carrera Dom 17:00',
  },
  {
    id: 'cal-2027-bra',
    round: 21,
    gp: 'GP de Brasil',
    countryCode: 'BR',
    flag: '🇧🇷',
    circuit: 'Interlagos, São Paulo',
    dates: '5 - 7 Nov 2027',
    sprint: true,
    scheduleART: 'Sprint Sáb 11:00 · Carrera Dom 14:00',
  },
  {
    id: 'cal-2027-lvg',
    round: 22,
    gp: 'GP de Las Vegas',
    countryCode: 'US',
    flag: '🇺🇸',
    circuit: 'Las Vegas Strip Circuit',
    dates: '18 - 20 Nov 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 03:00 · Carrera Dom 01:00',
  },
  {
    id: 'cal-2027-qat',
    round: 23,
    gp: 'GP de Qatar',
    countryCode: 'QA',
    flag: '🇶🇦',
    circuit: 'Lusail International Circuit',
    dates: '26 - 28 Nov 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 14:00 · Carrera Dom 13:00',
  },
  {
    id: 'cal-2027-abu',
    round: 24,
    gp: 'GP de Abu Dabi',
    countryCode: 'AE',
    flag: '🇦🇪',
    circuit: 'Yas Marina Circuit',
    dates: '3 - 5 Dic 2027',
    sprint: false,
    scheduleART: 'Qualy Sáb 11:00 · Carrera Dom 10:00',
  },
];

const F1MosaicLogo = () => (
  <div className="flex items-center gap-2.5 select-none" aria-label="Formula 1">
    <svg viewBox="0 0 210 56" className="h-9 w-auto" role="img" aria-label="Logo Formula 1">
      <defs>
        <linearGradient id="f1PolyA" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e10600" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      <path d="M8 46 L48 12 L134 12 L118 24 L62 24 L36 46 Z" fill="url(#f1PolyA)" />
      <polygon points="48,12 88,12 66,24 38,24" fill="#16a34a" opacity="0.88" />
      <polygon points="88,12 134,12 108,24 66,24" fill="#0284c7" opacity="0.85" />
      <path d="M52 46 L74 28 L122 28 L108 38 L82 38 L74 46 Z" fill="#f97316" />
      <polygon points="142,12 157,12 126,46 111,46" fill="#e10600" />
      <text x="160" y="24" fontSize="9" fontWeight="900" fill="#e10600">U</text>
      <text x="167" y="24" fontSize="9" fontWeight="900" fill="#16a34a">M</text>
      <text x="8" y="55" fontSize="12" fontWeight="800" fill="#f4f4f5" letterSpacing="0.5">
        Formula 1
      </text>
    </svg>
  </div>
);

const ApproxBadge = () => (
  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border border-amber-400 text-amber-300 bg-transparent">
    Aproximación
  </span>
);

const buildBaseFixedQuestions = (lineups = DEFAULT_TEAM_LINEUPS_2026) => {
  const allDrivers = lineups.flatMap((l) => l.drivers);
  const allTeams = lineups.map((l) => l.team);

  const driverQuestions = [
    { id: 'fixed-pole', text: '¿Quién obtendrá la pole position?', points: 3 },
    { id: 'fixed-q11', text: '¿Quién quedará 11° en la qualy?', points: 2 },
    { id: 'fixed-q17', text: '¿Quién quedará 17° en la qualy?', points: 2 },
    { id: 'fixed-p1', text: '¿Quién quedará 1° en la carrera?', points: 4 },
    { id: 'fixed-p2', text: '¿Quién quedará 2° en la carrera?', points: 3 },
    { id: 'fixed-p3', text: '¿Quién quedará 3° en la carrera?', points: 2 },
    { id: 'fixed-fl', text: '¿Quién tendrá la vuelta rápida?', points: 1 },
    { id: 'fixed-gain', text: '¿Qué piloto ganará más posiciones desde la largada hasta la 2da vuelta?', points: 1 },
    { id: 'fixed-lose', text: '¿Qué piloto perderá más posiciones desde la largada hasta la 2da vuelta?', points: 1 },
    { id: 'fixed-dotd', text: '¿Qué piloto obtendrá el Driver Of The Day?', points: 1 },
  ].map((q) => ({
    ...q,
    type: 'multiple',
    options: allDrivers,
    isFixed: true,
    group: 'drivers',
  }));

  const teamQuestions = [
    { id: 'fixed-pitstop', text: '¿Qué equipo hará el pitstop más rápido?', points: 1 },
    { id: 'fixed-team-pts', text: '¿Qué equipo hará más puntos entre sus dos pilotos?', points: 1 },
  ].map((q) => ({
    ...q,
    type: 'multiple',
    options: allTeams,
    isFixed: true,
    group: 'teams',
  }));

  const headToHeadQuestions = lineups.map((l) => ({
    id: `fixed-h2h-${l.team.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    text: `¿Qué piloto del equipo ${l.team} quedará por delante en la carrera?`,
    type: 'multiple',
    points: 1,
    options: [
      l.drivers[0],
      l.drivers[1],
      'Ambos abandonan (cuenta DNF, DNS y/o DSQ)',
    ],
    isFixed: true,
    group: 'h2h',
    team: l.team,
  }));

  const approxQuestions = [
    {
      id: 'fixed-dnf-count',
      text: '¿Cuántos abandonos habrán en la carrera?',
      type: 'aproximacion',
      points: 1,
      options: NUMBERS_1_TO_22,
      isFixed: true,
      group: 'approx',
    },
    {
      id: 'fixed-lapped-count',
      text: '¿Cuántos pilotos quedarán doblados en la carrera?',
      type: 'aproximacion',
      points: 1,
      options: NUMBERS_1_TO_22,
      isFixed: true,
      group: 'approx',
    },
  ];

  const polemanQuestion = {
    id: 'fixed-poleman-wins',
    text: '¿El poleman ganará la carrera?',
    type: 'multiple',
    points: 1,
    options: ['Sí', 'No'],
    isFixed: true,
    group: 'yesno',
  };

  return [
    ...driverQuestions,
    ...teamQuestions,
    ...headToHeadQuestions,
    ...approxQuestions,
    polemanQuestion,
  ];
};

const getTeamMeta = (teamName) => {
  if (!teamName) return null;
  return F1_TEAMS.find((t) => t.name.toLowerCase() === teamName.toLowerCase()) || null;
};

const TeamBadge = ({ teamName, compact = false }) => {
  const meta = getTeamMeta(teamName);
  if (!meta) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${meta.bg} ${meta.border} ${meta.text}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.color }}
      />
      {meta.name}
    </span>
  );
};

const UserAvatar = ({ name, photoURL, size = 'md', className = '' }) => {
  const sizeClasses =
    size === 'lg'
      ? 'w-14 h-14 text-lg rounded-2xl'
      : size === 'sm'
      ? 'w-7 h-7 text-[10px] rounded-full'
      : 'w-10 h-10 text-xs rounded-full';

  const initials = (name || 'F1')
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (photoURL) {
    return (
      <img
        src={photoURL}
        alt={name || 'Foto de perfil'}
        className={`${sizeClasses} object-cover border border-zinc-700 shrink-0 bg-zinc-900 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses} bg-[#e10600]/20 border border-[#e10600]/40 flex items-center justify-center text-white font-black uppercase shrink-0 ${className}`}
    >
      {initials}
    </div>
  );
};

const compressImageToBase64 = (file, maxSize = 220, quality = 0.78) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const SEED_RACES = [
  {
    id: 'gp-australia-2026',
    name: 'GP de Australia',
    circuit: 'Albert Park, Melbourne',
    date: '2026-03-15',
    status: 'Finalizado',
    questions: [
      {
        id: 'q-aus-1',
        text: '¿Quién gana la carrera?',
        type: 'multiple',
        points: 5,
        options: ['Lando Norris', 'Max Verstappen', 'Charles Leclerc', 'Oscar Piastri', 'Lewis Hamilton'],
        correctAnswer: 'Lando Norris',
      },
      {
        id: 'q-aus-2',
        text: '¿Quién se queda con la Pole Position?',
        type: 'multiple',
        points: 3,
        options: ['Lando Norris', 'Max Verstappen', 'Charles Leclerc', 'George Russell', 'Oscar Piastri'],
        correctAnswer: 'Lando Norris',
      },
      {
        id: 'q-aus-3',
        text: '¿En qué vuelta sale el primer Safety Car? (0 si no hay)',
        type: 'aproximacion',
        points: 3,
        options: [],
        correctAnswer: '34',
      },
      {
        id: 'q-aus-4',
        text: '¿Cuántos autos terminan la carrera?',
        type: 'aproximacion',
        points: 2,
        options: [],
        correctAnswer: '16',
      },
    ],
    createdAt: 1742000000000,
  },
  {
    id: 'gp-china-2026',
    name: 'GP de China',
    circuit: 'Circuito Internacional de Shanghái',
    date: '2026-03-22',
    status: 'Abierto',
    questions: [
      {
        id: 'q-chn-1',
        text: '¿Quién gana el GP de China?',
        type: 'multiple',
        points: 5,
        options: ['Max Verstappen', 'Lando Norris', 'Charles Leclerc', 'Lewis Hamilton', 'Oscar Piastri'],
        correctAnswer: '',
      },
      {
        id: 'q-chn-2',
        text: '¿Quién hace la vuelta rápida?',
        type: 'multiple',
        points: 2,
        options: ['Lando Norris', 'Max Verstappen', 'George Russell', 'Charles Leclerc', 'Kimi Antonelli'],
        correctAnswer: '',
      },
      {
        id: 'q-chn-3',
        text: '¿A cuántos segundos termina el 2° del ganador? (Aprox)',
        type: 'aproximacion',
        points: 3,
        options: [],
        correctAnswer: '',
      },
    ],
    createdAt: 1742600000000,
  },
];

const SEED_PREDICTIONS = [
  {
    id: 'gp-australia-2026__fran',
    raceId: 'gp-australia-2026',
    participant: 'Fran',
    userId: 'seed-fran',
    favoriteTeam: 'McLaren',
    favoriteDriver: 'Lando Norris',
    answers: {
      'q-aus-1': 'Lando Norris',
      'q-aus-2': 'Lando Norris',
      'q-aus-3': '32',
      'q-aus-4': '16',
    },
    manualPoints: {
      'q-aus-3': 3,
      'q-aus-4': 2,
    },
    submittedAt: 1741950000000,
  },
];

const normalizeId = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const calculateAnswerScore = (question, answerValue, manualPointsMap = {}) => {
  if (!question) return { points: 0, status: 'none' };

  const hasManual =
    manualPointsMap &&
    Object.prototype.hasOwnProperty.call(manualPointsMap, question.id) &&
    manualPointsMap[question.id] !== '' &&
    manualPointsMap[question.id] !== null &&
    manualPointsMap[question.id] !== undefined;

  if (question.type === 'aproximacion') {
    const pts = hasManual ? Number(manualPointsMap[question.id]) : 0;
    if (!hasManual) return { points: 0, status: 'pending' };
    if (pts >= question.points) return { points: pts, status: 'exact' };
    if (pts > 0) return { points: pts, status: 'partial' };
    return { points: 0, status: 'wrong' };
  }

  if (hasManual) {
    const pts = Number(manualPointsMap[question.id]);
    if (pts >= question.points) return { points: pts, status: 'exact' };
    if (pts > 0) return { points: pts, status: 'partial' };
    return { points: 0, status: 'wrong' };
  }

  if (!question.correctAnswer) {
    return { points: 0, status: 'pending' };
  }

  if (
    answerValue &&
    answerValue.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase()
  ) {
    return { points: Number(question.points) || 0, status: 'exact' };
  }
  return { points: 0, status: 'wrong' };
};

const StatusBadge = ({ status }) => {
  if (status === 'Abierto') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        Abierto
      </span>
    );
  }
  if (status === 'Cerrado') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
        <Clock className="w-3 h-3" />
        Cerrado
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-700/40 text-zinc-300 border border-zinc-600/40">
      <Flag className="w-3 h-3 text-[#e10600]" />
      Finalizado
    </span>
  );
};

export default function App() {
  const [user, setUser] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [races, setRaces] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seedLoaded, setSeedLoaded] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    email: '',
    password: '',
    name: '',
    favoriteTeam: 'Ferrari',
    favoriteDriver: 'Franco Colapinto',
  });
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [profileDraft, setProfileDraft] = useState({
    name: '',
    favoriteTeam: 'Ferrari',
    favoriteDriver: 'Franco Colapinto',
    photoURL: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [activeTab, setActiveTab] = useState('tabla');
  const [toast, setToast] = useState(null);

  const [selectedRaceIdForForm, setSelectedRaceIdForForm] = useState('');
  const [participantName, setParticipantName] = useState('');
  const [formAnswers, setFormAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedRaceIdForResults, setSelectedRaceIdForResults] = useState('');

  const [adminSubTab, setAdminSubTab] = useState('puntuar');
  const [selectedRaceIdForAdmin, setSelectedRaceIdForAdmin] = useState('');
  const [expandedRaceId, setExpandedRaceId] = useState('');

  const [newRace, setNewRace] = useState({
    name: '',
    circuit: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Abierto',
    category: 'campeonato', // 'campeonato' | 'pretemporada'
    isSprint: false,
    calendarId: '',
  });

  const [newQuestionDraft, setNewQuestionDraft] = useState({
    text: '',
    type: 'multiple',
    points: 3,
    optionsText: '',
    category: 'bonus',
    presetRange: 'custom',
  });

  const [teamLineups, setTeamLineups] = useState(DEFAULT_TEAM_LINEUPS_2026);
  const [fixedTemplate, setFixedTemplate] = useState(() =>
    buildBaseFixedQuestions(DEFAULT_TEAM_LINEUPS_2026)
  );
  const [sprintTemplate, setSprintTemplate] = useState([]);
  const [newFixedDraft, setNewFixedDraft] = useState({
    text: '',
    type: 'multiple',
    points: 3,
    optionsText: '',
  });
  const [newSprintDraft, setNewSprintDraft] = useState({
    text: '',
    type: 'multiple',
    points: 2,
    optionsText: '',
  });
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3800);
  };

  const seedInitialData = async () => {
    try {
      for (const r of SEED_RACES) {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', r.id), r);
      }
      for (const p of SEED_PREDICTIONS) {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', p.id), p);
      }
    } catch (err) {
      console.error('Error cargando datos semilla:', err);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error al autenticar:', err);
        setLoading(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const racesRef = collection(db, 'artifacts', appId, 'public', 'data', 'races');
    const predsRef = collection(db, 'artifacts', appId, 'public', 'data', 'predictions');
    const profilesRef = collection(db, 'artifacts', appId, 'public', 'data', 'profiles');

    const unsubRaces = onSnapshot(
      racesRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setRaces(list);
        setLoading(false);
        if (list.length === 0 && !seedLoaded) {
          setSeedLoaded(true);
          seedInitialData();
        }
      },
      (err) => {
        console.error('Error leyendo carreras:', err);
        setLoading(false);
      }
    );

    const unsubPreds = onSnapshot(predsRef, (snapshot) => {
      setPredictions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubProfiles = onSnapshot(profilesRef, (snapshot) => {
      setProfiles(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const templateRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions');
    const unsubTemplate = onSnapshot(templateRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data?.lineups)) setTeamLineups(data.lineups);
        if (Array.isArray(data?.questions)) setFixedTemplate(data.questions);
        if (Array.isArray(data?.sprintQuestions)) setSprintTemplate(data.sprintQuestions);
      }
    });

    return () => {
      unsubRaces();
      unsubPreds();
      unsubProfiles();
      unsubTemplate();
    };
  }, [user]);

  const currentProfile = useMemo(() => {
    if (!user) return null;
    return profiles.find((p) => p.id === user.uid) || null;
  }, [user, profiles]);

  const isRegisteredUser = Boolean(user && !user.isAnonymous);

  const isAdminUser = Boolean(
    isRegisteredUser &&
      user?.email &&
      ADMIN_EMAILS.map((e) => e.trim().toLowerCase()).includes(user.email.trim().toLowerCase())
  );

  useEffect(() => {
    if (activeTab === 'admin' && !isAdminUser) setActiveTab('tabla');
  }, [activeTab, isAdminUser]);

  useEffect(() => {
    if (currentProfile) {
      setProfileDraft({
        name: currentProfile.name || '',
        favoriteTeam: currentProfile.favoriteTeam || 'Ferrari',
        favoriteDriver: currentProfile.favoriteDriver || 'Franco Colapinto',
        photoURL: currentProfile.photoURL || '',
      });
      if (currentProfile.name && !participantName) setParticipantName(currentProfile.name);
    }
  }, [currentProfile]);

  useEffect(() => {
    if (races.length === 0) return;
    if (!selectedRaceIdForForm) {
      const openRace = races.find((r) => r.status === 'Abierto') || races[races.length - 1];
      setSelectedRaceIdForForm(openRace.id);
    }
    if (!selectedRaceIdForResults) {
      const finishedRace = [...races].reverse().find((r) => r.status === 'Finalizado') || races[0];
      setSelectedRaceIdForResults(finishedRace.id);
    }
    if (!selectedRaceIdForAdmin) setSelectedRaceIdForAdmin(races[races.length - 1].id);
  }, [races]);

  const knownParticipants = useMemo(() => {
    const set = new Set();
    profiles.forEach((p) => p.name && set.add(p.name.trim()));
    predictions.forEach((p) => p.participant && set.add(p.participant.trim()));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [profiles, predictions]);

  const profileByName = useMemo(() => {
    const map = {};
    profiles.forEach((p) => p.name && (map[p.name.trim().toLowerCase()] = p));
    return map;
  }, [profiles]);

  const profileByUid = useMemo(() => {
    const map = {};
    profiles.forEach((p) => (map[p.id] = p));
    return map;
  }, [profiles]);

  const leaderboard = useMemo(() => {
    const stats = {};
    const ensureEntry = (name, extra = {}) => {
      const key = name.trim().toLowerCase();
      if (!stats[key]) {
        const matchedProfile = (extra.userId && profileByUid[extra.userId]) || profileByName[key] || null;
        stats[key] = {
          name: matchedProfile?.name || name.trim(),
          userId: extra.userId || matchedProfile?.id || null,
          favoriteTeam: matchedProfile?.favoriteTeam || extra.favoriteTeam || '',
          favoriteDriver: matchedProfile?.favoriteDriver || extra.favoriteDriver || '',
          photoURL: matchedProfile?.photoURL || extra.photoURL || '',
          totalPoints: 0,
          racePoints: {},
          racesPlayed: 0,
          wins: 0,
          podiums: 0,
          exactHits: 0,
        };
      }
      return key;
    };

    knownParticipants.forEach((name) => ensureEntry(name));

    races
      .filter((r) => !r.isPreseason)
      .forEach((race) => {
        const racePreds = predictions.filter((p) => p.raceId === race.id);
        if (racePreds.length === 0) return;
        const raceScores = [];
        racePreds.forEach((pred) => {
          const key = ensureEntry(pred.participant, {
            userId: pred.userId,
            favoriteTeam: pred.favoriteTeam,
            favoriteDriver: pred.favoriteDriver,
          });
          let raceTotal = 0;
          let exactCount = 0;
          (race.questions || []).forEach((q) => {
            const res = calculateAnswerScore(q, pred.answers?.[q.id], pred.manualPoints);
            raceTotal += res.points;
            if (res.status === 'exact') exactCount += 1;
          });
          stats[key].racePoints[race.id] = raceTotal;
          stats[key].racesPlayed += 1;
          stats[key].totalPoints += raceTotal;
          stats[key].exactHits += exactCount;
          raceScores.push({ key, raceTotal });
        });
        if (race.status === 'Finalizado' && raceScores.length > 0) {
          raceScores.sort((a, b) => b.raceTotal - a.raceTotal);
          const topScore = raceScores[0].raceTotal;
          if (topScore > 0) {
            raceScores.forEach((entry, idx) => {
              if (entry.raceTotal === topScore) stats[entry.key].wins += 1;
              if (idx < 3 && entry.raceTotal > 0) stats[entry.key].podiums += 1;
            });
          }
        }
      });

    return Object.values(stats).sort((a, b) => b.totalPoints - a.totalPoints || b.wins - a.wins || b.exactHits - a.exactHits);
  }, [races, predictions, knownParticipants, profileByName, profileByUid]);

  const preseasonLeaderboard = useMemo(() => {
    const stats = {};
    races
      .filter((r) => r.isPreseason)
      .forEach((race) => {
        const racePreds = predictions.filter((p) => p.raceId === race.id);
        racePreds.forEach((pred) => {
          const key = (pred.participant || '').trim().toLowerCase();
          if (!key) return;
          const matchedProfile = (pred.userId && profileByUid[pred.userId]) || profileByName[key] || null;
          if (!stats[key]) {
            stats[key] = {
              name: matchedProfile?.name || pred.participant.trim(),
              favoriteTeam: matchedProfile?.favoriteTeam || pred.favoriteTeam || '',
              photoURL: matchedProfile?.photoURL || pred.photoURL || '',
              totalPoints: 0,
            };
          }
          let pts = 0;
          (race.questions || []).forEach((q) => {
            pts += calculateAnswerScore(q, pred.answers?.[q.id], pred.manualPoints).points;
          });
          stats[key].totalPoints += pts;
        });
      });
    return Object.values(stats).sort((a, b) => b.totalPoints - a.totalPoints);
  }, [races, predictions, profileByName, profileByUid]);

  const handleLogout = async () => {
    await signOut(auth);
    await signInAnonymously(auth);
    setActiveTab('tabla');
    showToast('Sesión cerrada');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!isRegisteredUser) {
      setShowAuthModal(true);
      return;
    }
    setSavingProfile(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'profiles', user.uid), {
        id: user.uid,
        email: user.email,
        name: profileDraft.name.trim(),
        favoriteTeam: profileDraft.favoriteTeam,
        favoriteDriver: profileDraft.favoriteDriver,
        photoURL: profileDraft.photoURL || '',
        updatedAt: Date.now(),
      });
      showToast('Perfil guardado');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePhotoFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageToBase64(file);
    setProfileDraft((prev) => ({ ...prev, photoURL: compressed }));
  };

  const handleSubmitProde = async (e) => {
    e.preventDefault();
    const race = races.find((r) => r.id === selectedRaceIdForForm);
    const cleanName = (currentProfile?.name || participantName || '').trim();
    if (!race || !cleanName || race.status !== 'Abierto') return;
    setIsSubmitting(true);
    try {
      const predId = isRegisteredUser ? `${race.id}__${user.uid}` : `${race.id}__${normalizeId(cleanName)}`;
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', predId), {
        id: predId,
        raceId: race.id,
        userId: isRegisteredUser ? user.uid : null,
        participant: cleanName,
        favoriteTeam: currentProfile?.favoriteTeam || '',
        favoriteDriver: currentProfile?.favoriteDriver || '',
        answers: formAnswers,
        manualPoints: {},
        submittedAt: Date.now(),
      });
      showToast(`¡Prode de ${cleanName} guardado!`);
      setSelectedRaceIdForResults(race.id);
      setActiveTab('resultados');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateRace = async (e) => {
    e.preventDefault();
    if (!user || !newRace.name.trim()) return;
    const isPreseason = newRace.category === 'pretemporada';
    const id = `${normalizeId(newRace.name)}-${Date.now().toString().slice(-4)}`;

    const inheritedFixedQuestions = isPreseason
      ? []
      : fixedTemplate.map((fq, idx) => ({
          id: `q-${Date.now()}-fixed-${idx}`,
          text: fq.text,
          type: fq.type || 'multiple',
          points: Number(fq.points) || 1,
          options: fq.options || [],
          isFixed: true,
          correctAnswer: '',
        }));

    const inheritedSprintQuestions =
      !isPreseason && newRace.isSprint
        ? sprintTemplate.map((sq, idx) => ({
            id: `q-${Date.now()}-sprint-${idx}`,
            text: sq.text,
            type: sq.type || 'multiple',
            points: Number(sq.points) || 1,
            options: sq.options || [],
            isFixed: true,
            isSprintExtra: true,
            correctAnswer: '',
          }))
        : [];

    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', id), {
      id,
      name: newRace.name.trim(),
      circuit: newRace.circuit.trim() || 'Circuito F1',
      date: newRace.date,
      status: newRace.status,
      isPreseason,
      isSprint: Boolean(newRace.isSprint),
      calendarId: newRace.calendarId || '',
      questions: [...inheritedFixedQuestions, ...inheritedSprintQuestions],
      createdAt: Date.now(),
    });
    setNewRace({
      name: '',
      circuit: '',
      date: new Date().toISOString().split('T')[0],
      status: 'Abierto',
      category: 'campeonato',
      isSprint: false,
      calendarId: '',
    });
    setExpandedRaceId(id);
    setSelectedRaceIdForAdmin(id);
    showToast(isPreseason ? 'Prode de pretemporada creado' : 'GP creado');
  };

  const handleDeleteRace = async (race) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id));
    setConfirmModal(null);
    showToast(`${race.name} eliminado`);
  };

  const handleAddQuestion = async (race) => {
    if (!newQuestionDraft.text.trim()) return;
    const opts =
      newQuestionDraft.presetRange === '1-22'
        ? NUMBERS_1_TO_22
        : newQuestionDraft.type === 'multiple'
        ? newQuestionDraft.optionsText.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    const newQ = {
      id: `q-${Date.now()}`,
      text: newQuestionDraft.text.trim(),
      type: newQuestionDraft.presetRange === '1-22' ? 'aproximacion' : newQuestionDraft.type,
      points: Number(newQuestionDraft.points) || 1,
      options: opts,
      isFixed: newQuestionDraft.category === 'fixed',
      correctAnswer: '',
    };
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: [...(race.questions || []), newQ],
    });
    setNewQuestionDraft({
      text: '',
      type: 'multiple',
      points: 3,
      optionsText: '',
      category: 'bonus',
      presetRange: 'custom',
    });
    showToast('Pregunta agregada');
  };

  const handleDeleteQuestion = async (race, qId) => {
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: (race.questions || []).filter((q) => q.id !== qId),
    });
    showToast('Pregunta eliminada');
  };

  const handleUpdateQuestionPoints = async (race, qId, pts) => {
    const cleanPts = Math.max(0, Number(pts) || 0);
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: (race.questions || []).map((q) => (q.id === qId ? { ...q, points: cleanPts } : q)),
    });
    showToast('Puntos de la pregunta actualizados');
  };

  const handleUpdateQuestionOptions = async (race, qId, optionsText) => {
    const parsedOptions = optionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: (race.questions || []).map((q) =>
        q.id === qId ? { ...q, options: parsedOptions } : q
      ),
    });
    showToast('Opciones actualizadas');
  };

  const handleSetManualPoints = async (pred, qId, ptsValue) => {
    const newManual = { ...(pred.manualPoints || {}) };
    if (ptsValue === '') delete newManual[qId];
    else newManual[qId] = Math.max(0, Number(ptsValue));
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', pred.id), {
      ...pred,
      manualPoints: newManual,
    });
  };

  const handleUpdateRaceStatus = async (race, newStatus) => {
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      status: newStatus,
    });
    showToast(`Estado cambiado a ${newStatus}`);
  };

  const handleSetCorrectAnswer = async (race, qId, answer) => {
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        ...race,
        questions: (race.questions || []).map((q) =>
          q.id === qId ? { ...q, correctAnswer: answer } : q
        ),
      });
      showToast('Respuesta oficial actualizada');
    } catch (err) {
      console.error('Error guardando respuesta oficial:', err);
      showToast('No se pudo guardar la respuesta oficial', 'error');
    }
  };

  const handleAddFixedQuestion = async () => {
    if (!newFixedDraft.text.trim()) return;
    const opts =
      newFixedDraft.type === 'multiple'
        ? newFixedDraft.optionsText.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    const updated = [
      ...fixedTemplate,
      {
        id: `fixed-custom-${Date.now()}`,
        text: newFixedDraft.text.trim(),
        type: newFixedDraft.type,
        points: Number(newFixedDraft.points) || 1,
        options: opts,
        isFixed: true,
      },
    ];
    setSavingTemplate(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'), {
        lineups: teamLineups,
        questions: updated,
        sprintQuestions: sprintTemplate,
        updatedAt: Date.now(),
      });
      setFixedTemplate(updated);
      setNewFixedDraft({ text: '', type: 'multiple', points: 3, optionsText: '' });
      showToast('Pregunta fija agregada');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteFixedQuestion = async (fixedId) => {
    const updated = fixedTemplate.filter((q) => q.id !== fixedId);
    setSavingTemplate(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'), {
        lineups: teamLineups,
        questions: updated,
        sprintQuestions: sprintTemplate,
        updatedAt: Date.now(),
      });
      setFixedTemplate(updated);
      showToast('Pregunta fija quitada');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const email = authForm.email.trim();
      const password = authForm.password;
      if (authMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const cleanName = authForm.name.trim() || email.split('@')[0];
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'profiles', cred.user.uid), {
          id: cred.user.uid,
          email,
          name: cleanName,
          favoriteTeam: authForm.favoriteTeam || 'Ferrari',
          favoriteDriver: authForm.favoriteDriver || 'Franco Colapinto',
          photoURL: '',
          updatedAt: Date.now(),
        });
        setParticipantName(cleanName);
        showToast('Cuenta creada e iniciaste sesión');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        showToast('Sesión iniciada');
      }
      setShowAuthModal(false);
      setAuthForm((prev) => ({ ...prev, password: '' }));
    } catch (err) {
      console.error('Error de autenticación:', err);
      const code = err?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setAuthError('Email o contraseña incorrectos.');
      } else if (code === 'auth/email-already-in-use') {
        setAuthError('Ese email ya está registrado. Probá iniciar sesión.');
      } else {
        setAuthError(err?.message || 'No se pudo completar la autenticación.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAddSprintQuestion = async () => {
    if (!newSprintDraft.text.trim()) return;
    const opts =
      newSprintDraft.type === 'multiple'
        ? newSprintDraft.optionsText.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    const updated = [
      ...sprintTemplate,
      {
        id: `sprint-${Date.now()}`,
        text: newSprintDraft.text.trim(),
        type: newSprintDraft.type,
        points: Number(newSprintDraft.points) || 1,
        options: opts,
        isFixed: true,
        isSprintExtra: true,
      },
    ];
    setSavingTemplate(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'), {
        lineups: teamLineups,
        questions: fixedTemplate,
        sprintQuestions: updated,
        updatedAt: Date.now(),
      });
      setSprintTemplate(updated);
      setNewSprintDraft({ text: '', type: 'multiple', points: 2, optionsText: '' });
      showToast('Pregunta agregada a la plantilla Sprint');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteSprintQuestion = async (sprintId) => {
    const updated = sprintTemplate.filter((q) => q.id !== sprintId);
    setSavingTemplate(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'), {
        lineups: teamLineups,
        questions: fixedTemplate,
        sprintQuestions: updated,
        updatedAt: Date.now(),
      });
      setSprintTemplate(updated);
      showToast('Pregunta Sprint quitada');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleSaveLineupsToTemplate = async () => {
    const extraCustomFixed = fixedTemplate.filter((q) => !q.id.startsWith('fixed-'));
    const updatedQuestions = [...buildBaseFixedQuestions(teamLineups), ...extraCustomFixed];
    setSavingTemplate(true);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'fixedQuestions'), {
        lineups: teamLineups,
        questions: updatedQuestions,
        sprintQuestions: sprintTemplate,
        updatedAt: Date.now(),
      });
      setFixedTemplate(updatedQuestions);
      showToast('Grilla actualizada');
    } finally {
      setSavingTemplate(false);
    }
  };

  const activeFormRace = races.find((r) => r.id === selectedRaceIdForForm);
  const activeResultRace = races.find((r) => r.id === selectedRaceIdForResults);
  const activeAdminRace = races.find((r) => r.id === selectedRaceIdForAdmin);

  const navTabs = useMemo(() => {
    const base = [
      { id: 'tabla', label: 'Tabla General', icon: Trophy },
      { id: 'calendario', label: 'Calendario 2027', icon: Flag },
      { id: 'prode', label: 'Mis Prodes', icon: Send },
      { id: 'resultados', label: 'Respuestas', icon: Users },
      { id: 'perfil', label: isRegisteredUser ? currentProfile?.name || 'Mi Perfil' : 'Mi Perfil', icon: UserCircle },
    ];
    if (isAdminUser) {
      base.push({ id: 'admin', label: 'Admin', icon: ShieldCheck });
    }
    return base;
  }, [isRegisteredUser, currentProfile, isAdminUser]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0d10] text-white flex items-center justify-center">
        Cargando Prode F1...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0d10] text-zinc-100 pb-16">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-zinc-900 border border-emerald-500/40 text-white px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toast.message}
        </div>
      )}

      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#17171f] border border-zinc-700 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-white">{confirmModal.title}</h3>
            <p className="text-sm text-zinc-400">{confirmModal.message}</p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg text-sm bg-zinc-800 text-zinc-300"
              >
                Cancelar
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-lg text-sm bg-[#e10600] text-white font-bold"
              >
                {confirmModal.confirmText || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0e0e12]/90 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <F1MosaicLogo />
          </div>

          <nav className="flex items-center gap-1 flex-wrap">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold ${
                    activeTab === tab.id ? 'bg-[#e10600] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {activeTab === 'tabla' && (
          <div className="space-y-6">
            <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
                <h2 className="text-sm font-black uppercase tracking-wide text-white">Campeonato Principal</h2>
                <span className="text-xs text-zinc-400">Excluye pretemporada</span>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-900 text-xs uppercase text-zinc-400 border-b border-zinc-800">
                    <th className="py-3 px-4">Pos</th>
                    <th className="py-3 px-4">Participante</th>
                    <th className="py-3 px-4 text-center">Puntos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-sm">
                  {leaderboard.map((row, idx) => (
                    <tr key={row.name}>
                      <td className="py-3 px-4 font-black">{idx + 1}</td>
                      <td className="py-3 px-4 flex items-center gap-2.5">
                        <UserAvatar name={row.name} photoURL={row.photoURL} size="sm" />
                        <span>{row.name}</span>
                        <TeamBadge teamName={row.favoriteTeam} compact />
                      </td>
                      <td className="py-3 px-4 text-center font-black text-[#ff4d47]">{row.totalPoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-[#15181e] border border-amber-500/30 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
                <h2 className="text-sm font-black uppercase tracking-wide text-amber-300">Tabla Pretemporada (Aparte)</h2>
                <span className="text-xs text-zinc-400">No suma al campeonato</span>
              </div>
              {preseasonLeaderboard.length === 0 ? (
                <p className="p-4 text-xs text-zinc-400">Todavía no hay puntos de pretemporada cargados.</p>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-zinc-900 text-xs uppercase text-zinc-400 border-b border-zinc-800">
                      <th className="py-3 px-4">Pos</th>
                      <th className="py-3 px-4">Participante</th>
                      <th className="py-3 px-4 text-center">Puntos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {preseasonLeaderboard.map((row, idx) => (
                      <tr key={row.name}>
                        <td className="py-3 px-4 font-black">{idx + 1}</td>
                        <td className="py-3 px-4 flex items-center gap-2.5">
                          <UserAvatar name={row.name} photoURL={row.photoURL} size="sm" />
                          <span>{row.name}</span>
                          <TeamBadge teamName={row.favoriteTeam} compact />
                        </td>
                        <td className="py-3 px-4 text-center font-black text-amber-300">{row.totalPoints}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {activeTab === 'calendario' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-black uppercase italic">Calendario Fórmula 1 2027 (Hora Argentina)</h2>
              <span className="text-xs text-zinc-400">24 Grandes Premios · ART (UTC-3)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CALENDAR_2027.map((item) => {
                const linkedRace = races.find((r) => r.calendarId === item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-[#15181e] border border-zinc-800 rounded-2xl p-4 flex items-start gap-3.5"
                  >
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-2xl shrink-0">
                      {item.flag}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-[#e10600]">R{item.round}</span>
                        <h3 className="font-bold text-white truncate">{item.gp}</h3>
                        {item.sprint && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40">
                            Sprint
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400">{item.circuit}</p>
                      <p className="text-xs text-zinc-300">Fechas: {item.dates}</p>
                      <p className="text-[11px] text-zinc-400">{item.scheduleART}</p>
                      <div className="pt-1 flex items-center gap-2">
                        {linkedRace ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRaceIdForForm(linkedRace.id);
                              setActiveTab('prode');
                            }}
                            className="px-3 py-1 rounded-lg bg-[#e10600] text-white text-xs font-bold"
                          >
                            Ir al prode vinculado
                          </button>
                        ) : (
                          <span className="text-[11px] text-zinc-500">Sin prode vinculado</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'prode' && activeFormRace && (
          <form onSubmit={handleSubmitProde} className="max-w-2xl mx-auto bg-[#15181e] border border-zinc-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-black uppercase italic">{activeFormRace.name}</h2>
                {activeFormRace.isPreseason && (
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold border border-amber-400 text-amber-300">
                    Pretemporada
                  </span>
                )}
                {activeFormRace.isSprint && (
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40">
                    Sprint
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedRaceIdForForm}
                  onChange={(e) => setSelectedRaceIdForForm(e.target.value)}
                  className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white"
                >
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.isPreseason ? 'Pretemporada' : r.status})
                    </option>
                  ))}
                </select>
                <StatusBadge status={activeFormRace.status} />
              </div>
            </div>
            {!isRegisteredUser && (
              <input
                type="text"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="Tu nombre"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-white"
              />
            )}
            {(activeFormRace.questions || []).map((q, idx) => (
              <div key={q.id} className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-sm">
                    #{idx + 1} {q.text} · <span className="text-[#ff4d47]">{q.points || 0} pts</span>
                  </p>
                  {q.type === 'aproximacion' && <ApproxBadge />}
                </div>
                {q.type === 'multiple' ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options || []).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setFormAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                          className={`py-2 px-3 rounded-lg border text-xs font-bold text-left ${
                            formAnswers[q.id] === opt
                              ? 'border-[#e10600] bg-[#e10600]/20 text-white'
                              : 'border-zinc-700 bg-zinc-950 text-zinc-300'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (q.options || []).length > 0 ? (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {q.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setFormAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                        className={`py-2 rounded-lg border text-xs font-bold ${
                          formAnswers[q.id] === opt
                            ? 'border-[#e10600] bg-[#e10600]/20 text-white'
                            : 'border-zinc-700 bg-zinc-950 text-zinc-300'
                        }`}
                      >
                        {opt}°
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={formAnswers[q.id] || ''}
                    onChange={(e) => setFormAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Escribí tu aproximación..."
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                  />
                )}
              </div>
            ))}
            <button type="submit" disabled={isSubmitting || activeFormRace.status !== 'Abierto'} className="w-full py-3 rounded-xl bg-[#e10600] font-black uppercase text-sm disabled:opacity-50">
              {isSubmitting ? 'Guardando...' : 'Enviar mi Prode'}
            </button>
          </form>
        )}

        {activeTab === 'resultados' && activeResultRace && (
          <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-black">{activeResultRace.name}</h2>
              <select
                value={selectedRaceIdForResults}
                onChange={(e) => setSelectedRaceIdForResults(e.target.value)}
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
              >
                {races.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <p className="text-sm text-zinc-400">
              {predictions.filter((p) => p.raceId === activeResultRace.id).length} pronósticos cargados.
            </p>
          </div>
        )}

        {activeTab === 'perfil' && (
          <div className="max-w-xl mx-auto bg-[#15181e] border border-zinc-800 rounded-2xl p-6 space-y-4">
            {!isRegisteredUser ? (
              <button
                onClick={() => setShowAuthModal(true)}
                className="w-full py-3 rounded-xl bg-[#e10600] font-bold text-sm"
              >
                Iniciar sesión / Registrarme
              </button>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="flex items-center gap-3">
                  <UserAvatar name={profileDraft.name} photoURL={profileDraft.photoURL} size="lg" />
                  <label className="text-xs font-bold text-[#e10600] cursor-pointer inline-flex items-center gap-1.5">
                    <Camera className="w-4 h-4" />
                    Cambiar foto
                    <input type="file" accept="image/*" onChange={handlePhotoFileChange} className="hidden" />
                  </label>
                </div>
                <input
                  type="text"
                  value={profileDraft.name}
                  onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-white"
                />
                <button type="submit" disabled={savingProfile} className="w-full py-3 rounded-xl bg-[#e10600] font-bold text-sm flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" />
                  Guardar Perfil
                </button>
                <button type="button" onClick={handleLogout} className="w-full py-2 text-xs text-red-400 inline-flex items-center justify-center gap-1.5">
                  <LogOut className="w-3.5 h-3.5" />
                  Cerrar sesión
                </button>
              </form>
            )}
          </div>
        )}

        {activeTab === 'admin' && isAdminUser && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAdminSubTab('puntuar')}
                className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 ${
                  adminSubTab === 'puntuar' ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                <Award className="w-4 h-4" />
                Puntuar
              </button>
              <button
                onClick={() => setAdminSubTab('carreras')}
                className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 ${
                  adminSubTab === 'carreras' ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Carreras
              </button>
            </div>

            {adminSubTab === 'puntuar' && activeAdminRace && (
              <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <select
                    value={selectedRaceIdForAdmin}
                    onChange={(e) => setSelectedRaceIdForAdmin(e.target.value)}
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-white text-sm"
                  >
                    {races.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    {['Abierto', 'Cerrado', 'Finalizado'].map((st) => (
                      <button
                        key={st}
                        onClick={() => handleUpdateRaceStatus(activeAdminRace, st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          activeAdminRace.status === st ? 'bg-[#e10600] text-white' : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {(activeAdminRace.questions || []).map((q) => (
                  <div key={q.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{q.text}</span>
                    {q.type === 'multiple' ? (
                      <select
                        value={q.correctAnswer || ''}
                        onChange={(e) => handleSetCorrectAnswer(activeAdminRace, q.id, e.target.value)}
                        className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white"
                      >
                        <option value="">Sin definir</option>
                        {(q.options || []).map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={q.correctAnswer || ''}
                        onChange={(e) => handleSetCorrectAnswer(activeAdminRace, q.id, e.target.value)}
                        placeholder="Respuesta oficial (ej: 16)"
                        className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white w-48"
                      />
                    )}
                  </div>
                ))}

                {predictions
                  .filter((p) => p.raceId === activeAdminRace.id)
                  .map((pred) => (
                    <div key={pred.id} className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold">{pred.participant}</span>
                      <div className="flex items-center gap-2">
                        {(activeAdminRace.questions || []).map((q) => (
                          <input
                            key={q.id}
                            type="number"
                            min="0"
                            value={pred.manualPoints?.[q.id] ?? ''}
                            onChange={(e) => handleSetManualPoints(pred, q.id, e.target.value)}
                            placeholder={q.text.slice(0, 6)}
                            className="w-16 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                          />
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {adminSubTab === 'carreras' && (
              <div className="space-y-4">
                <form onSubmit={handleCreateRace} className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap gap-3">
                    <input
                      type="text"
                      value={newRace.name}
                      onChange={(e) => setNewRace({ ...newRace, name: e.target.value })}
                      placeholder="Nombre del GP o Pretemporada"
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                    <input
                      type="text"
                      value={newRace.circuit}
                      onChange={(e) => setNewRace({ ...newRace, circuit: e.target.value })}
                      placeholder="Circuito"
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    />
                    <select
                      value={newRace.category}
                      onChange={(e) => setNewRace({ ...newRace, category: e.target.value })}
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    >
                      <option value="campeonato">Campeonato (suma tabla)</option>
                      <option value="pretemporada">Pretemporada (tabla aparte)</option>
                    </select>
                    <select
                      value={newRace.calendarId}
                      onChange={(e) => {
                        const calId = e.target.value;
                        const found = CALENDAR_2027.find((c) => c.id === calId);
                        setNewRace((prev) => ({
                          ...prev,
                          calendarId: calId,
                          name: found ? found.gp : prev.name,
                          circuit: found ? found.circuit : prev.circuit,
                          isSprint: found ? found.sprint : prev.isSprint,
                        }));
                      }}
                      className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                    >
                      <option value="">Vincular a Calendario 2027...</option>
                      {CALENDAR_2027.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.flag} R{c.round} · {c.gp} {c.sprint ? '(Sprint)' : ''}
                        </option>
                      ))}
                    </select>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-zinc-300">
                      <input
                        type="checkbox"
                        checked={newRace.isSprint}
                        onChange={(e) => setNewRace({ ...newRace, isSprint: e.target.checked })}
                      />
                      Formato Sprint
                    </label>
                    <button type="submit" className="bg-[#e10600] text-white font-bold text-sm rounded-xl px-4 py-2.5 inline-flex items-center gap-1.5">
                      <Plus className="w-4 h-4" />
                      Agregar GP
                    </button>
                  </div>
                </form>

                {races.map((race) => (
                  <div key={race.id} className="bg-[#15181e] border border-zinc-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setExpandedRaceId(expandedRaceId === race.id ? '' : race.id)}
                        className="font-bold text-white flex items-center gap-2"
                      >
                        {expandedRaceId === race.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        {race.name}
                        {race.isPreseason && (
                          <span className="px-2 py-0.5 rounded-md text-[11px] border border-amber-400 text-amber-300">
                            Pretemporada
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmModal({
                            title: `¿Eliminar ${race.name}?`,
                            message: 'Se borrará este Gran Premio.',
                            confirmText: 'Eliminar',
                            onConfirm: () => handleDeleteRace(race),
                          })
                        }
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {expandedRaceId === race.id && (
                      <div className="space-y-2 pt-2 border-t border-zinc-800">
                        {(race.questions || []).map((q) => (
                          <div key={q.id} className="space-y-2 text-xs bg-zinc-900 p-3 rounded-lg">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span>{q.text} · <strong>{q.points || 0} pts</strong></span>
                                {q.type === 'aproximacion' && <ApproxBadge />}
                              </div>
                              <div className="flex items-center gap-2">
                                <label className="text-zinc-400">Pts:</label>
                                <input
                                  type="number"
                                  min="0"
                                  defaultValue={q.points || 1}
                                  onBlur={(e) => handleUpdateQuestionPoints(race, q.id, e.target.value)}
                                  className="w-16 bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                                />
                                <button type="button" onClick={() => handleDeleteQuestion(race, q.id)} className="text-zinc-500 hover:text-red-400">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-zinc-400">Opciones:</span>
                              <input
                                type="text"
                                defaultValue={(q.options || []).join(', ')}
                                onBlur={(e) => handleUpdateQuestionOptions(race, q.id, e.target.value)}
                                placeholder="Vacío para libre o separadas por coma"
                                className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-2.5 py-1 text-xs text-white"
                              />
                            </div>
                          </div>
                        ))}
                        <div className="flex flex-wrap gap-2 pt-2">
                          <input
                            type="text"
                            value={newQuestionDraft.text}
                            onChange={(e) => setNewQuestionDraft({ ...newQuestionDraft, text: e.target.value })}
                            placeholder="Nueva pregunta"
                            className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                          <input
                            type="number"
                            min="1"
                            value={newQuestionDraft.points}
                            onChange={(e) => setNewQuestionDraft({ ...newQuestionDraft, points: Number(e.target.value) || 1 })}
                            className="w-20 bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white"
                          />
                          <select
                            value={newQuestionDraft.presetRange}
                            onChange={(e) => setNewQuestionDraft({ ...newQuestionDraft, presetRange: e.target.value })}
                            className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white"
                          >
                            <option value="custom">Opciones manuales</option>
                            <option value="1-22">Posiciones 1 al 22</option>
                          </select>
                          {newQuestionDraft.presetRange !== '1-22' && (
                            <input
                              type="text"
                              value={newQuestionDraft.optionsText}
                              onChange={(e) => setNewQuestionDraft({ ...newQuestionDraft, optionsText: e.target.value })}
                              placeholder="Opciones separadas por coma"
                              className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white"
                            />
                          )}
                          <button type="button" onClick={() => handleAddQuestion(race)} className="px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-950 text-xs font-bold">
                            Agregar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                <div className="bg-[#15181e] border border-zinc-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase">Plantilla Fija ({fixedTemplate.length})</span>
                    <button type="button" disabled={savingTemplate} onClick={handleSaveLineupsToTemplate} className="px-3 py-1.5 rounded-lg bg-[#e10600] text-xs font-bold inline-flex items-center gap-1">
                      <RotateCcw className="w-3.5 h-3.5" />
                      Guardar grilla
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={newFixedDraft.text}
                      onChange={(e) => setNewFixedDraft({ ...newFixedDraft, text: e.target.value })}
                      placeholder="Nueva pregunta fija"
                      className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <input
                      type="number"
                      min="1"
                      value={newFixedDraft.points}
                      onChange={(e) => setNewFixedDraft({ ...newFixedDraft, points: Number(e.target.value) || 1 })}
                      className="w-20 bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white"
                    />
                    <button type="button" disabled={savingTemplate} onClick={handleAddFixedQuestion} className="px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-950 text-xs font-bold">
                      + Fija
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {fixedTemplate.map((fq) => (
                      <span key={fq.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
                        {fq.text} ({fq.points || 0} pts)
                        <button type="button" onClick={() => handleDeleteFixedQuestion(fq.id)} className="text-zinc-500 hover:text-red-400">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-[#15181e] border border-amber-500/30 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-amber-300">
                      Plantilla Fija Sprint ({sprintTemplate.length})
                    </span>
                    <span className="text-[11px] text-zinc-400">Sin preguntas extra precargadas</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={newSprintDraft.text}
                      onChange={(e) => setNewSprintDraft({ ...newSprintDraft, text: e.target.value })}
                      placeholder="Nueva pregunta extra para Sprint"
                      className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <input
                      type="number"
                      min="1"
                      value={newSprintDraft.points}
                      onChange={(e) => setNewSprintDraft({ ...newSprintDraft, points: Number(e.target.value) || 1 })}
                      className="w-20 bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={newSprintDraft.optionsText}
                      onChange={(e) => setNewSprintDraft({ ...newSprintDraft, optionsText: e.target.value })}
                      placeholder="Opciones (coma) o vacío para libre"
                      className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <button
                      type="button"
                      disabled={savingTemplate}
                      onClick={handleAddSprintQuestion}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 text-zinc-950 text-xs font-bold"
                    >
                      + Sprint
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sprintTemplate.map((sq) => (
                      <span key={sq.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-amber-500/30 text-xs">
                        {sq.text} ({sq.points || 0} pts)
                        <button type="button" onClick={() => handleDeleteSprintQuestion(sq.id)} className="text-zinc-500 hover:text-red-400">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleAuthSubmit} className="bg-[#17171f] border border-zinc-700 rounded-2xl p-6 max-w-md w-full space-y-3">
            <h3 className="text-lg font-black uppercase">{authMode === 'login' ? 'Ingresar' : 'Registrarse'}</h3>
            {authMode === 'register' && (
              <input
                type="text"
                required
                placeholder="Nombre"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            )}
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
              <input
                type="email"
                required
                placeholder="Email"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Contraseña"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white"
              />
            </div>
            {authError && <p className="text-xs text-red-400">{authError}</p>}
            <button type="submit" disabled={authBusy} className="w-full py-2.5 rounded-xl bg-[#e10600] font-bold text-sm flex items-center justify-center gap-1.5">
              <Unlock className="w-4 h-4" />
              {authBusy ? 'Cargando...' : 'Continuar'}
            </button>
            <button type="button" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} className="w-full text-xs text-zinc-400">
              {authMode === 'login' ? 'Crear cuenta' : 'Ya tengo cuenta'}
            </button>
            <button type="button" onClick={() => setShowAuthModal(false)} className="w-full text-xs text-zinc-500">
              Cerrar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
