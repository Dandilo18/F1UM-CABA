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
  AlertCircle,
  Check,
  Clock,
  SlidersHorizontal,
  UserCircle,
  LogOut,
  Mail,
  KeyRound,
  Camera,
} from 'lucide-react';

// --- CONFIGURACIÓN E INICIALIZACIÓN DE FIREBASE ---
const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : {
        apiKey: 'demo-key',
        authDomain: 'demo.firebaseapp.com',
        projectId: 'demo-project',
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
      text: '¿Cuántos abandonos habrán en la carrera? (Aproximación 1 al 22)',
      type: 'aproximacion',
      points: 1,
      options: NUMBERS_1_TO_22,
      isFixed: true,
      group: 'approx',
    },
    {
      id: 'fixed-lapped-count',
      text: '¿Cuántos pilotos quedarán doblados en la carrera? (Aproximación 1 al 22)',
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
