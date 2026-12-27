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
  });

  const [newQuestionDraft, setNewQuestionDraft] = useState({
    text: '',
    type: 'multiple',
    points: 3,
    optionsText: '',
    category: 'bonus',
  });

  const [teamLineups, setTeamLineups] = useState(DEFAULT_TEAM_LINEUPS_2026);
  const [fixedTemplate, setFixedTemplate] = useState(() =>
    buildBaseFixedQuestions(DEFAULT_TEAM_LINEUPS_2026)
  );
  const [newFixedDraft, setNewFixedDraft] = useState({
    text: '',
    type: 'multiple',
    points: 3,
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

    races.forEach((race) => {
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

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, authForm.email.trim(), authForm.password);
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'profiles', cred.user.uid), {
          id: cred.user.uid,
          email: cred.user.email,
          name: authForm.name.trim(),
          favoriteTeam: authForm.favoriteTeam,
          favoriteDriver: authForm.favoriteDriver,
          updatedAt: Date.now(),
        });
        setShowAuthModal(false);
        showToast(`¡Bienvenido, ${authForm.name.trim()}!`);
      } else {
        await signInWithEmailAndPassword(auth, authForm.email.trim(), authForm.password);
        setShowAuthModal(false);
        showToast('Sesión iniciada.');
      }
    } catch (err) {
      const code = err?.code || 'unknown';
      setAuthError(`Error (${code}): ${err?.message || 'Revisá el email y la contraseña.'}`);
    } finally {
      setAuthBusy(false);
    }
  };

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
    const id = `${normalizeId(newRace.name)}-${Date.now().toString().slice(-4)}`;
    const inheritedFixedQuestions = fixedTemplate.map((fq, idx) => ({
      id: `q-${Date.now()}-fixed-${idx}`,
      text: fq.text,
      type: fq.type || 'multiple',
      points: Number(fq.points) || 1,
      options: fq.options || [],
      isFixed: true,
      correctAnswer: '',
    }));
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', id), {
      id,
      name: newRace.name.trim(),
      circuit: newRace.circuit.trim() || 'Circuito F1',
      date: newRace.date,
      status: newRace.status,
      questions: inheritedFixedQuestions,
      createdAt: Date.now(),
    });
    setNewRace({ name: '', circuit: '', date: new Date().toISOString().split('T')[0], status: 'Abierto' });
    setExpandedRaceId(id);
    setSelectedRaceIdForAdmin(id);
    showToast('GP creado');
  };

  const handleDeleteRace = async (race) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id));
    setConfirmModal(null);
    showToast(`${race.name} eliminado`);
  };

  const handleAddQuestion = async (race) => {
    if (!newQuestionDraft.text.trim()) return;
    const opts =
      newQuestionDraft.type === 'multiple'
        ? newQuestionDraft.optionsText.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    const newQ = {
      id: `q-${Date.now()}`,
      text: newQuestionDraft.text.trim(),
      type: newQuestionDraft.type,
      points: Number(newQuestionDraft.points) || 1,
      options: opts,
      isFixed: newQuestionDraft.category === 'fixed',
      correctAnswer: '',
    };
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: [...(race.questions || []), newQ],
    });
    setNewQuestionDraft({ text: '', type: 'multiple', points: 3, optionsText: '', category: 'bonus' });
    showToast('Pregunta agregada');
  };

  const handleDeleteQuestion = async (race, qId) => {
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: (race.questions || []).filter((q) => q.id !== qId),
    });
    showToast('Pregunta eliminada');
  };

  const handleSetCorrectAnswer = async (race, qId, answerValue) => {
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
      ...race,
      questions: (race.questions || []).map((q) => (q.id === qId ? { ...q, correctAnswer: answerValue } : q)),
    });
    showToast('Respuesta oficial actualizada');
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

  const handleAddFixedQuestion = async () => {
    if (!newFixedDraft.text.trim()) return;
    const opts =
      newFixedDraft.type === 'multiple'
        ? newFixedDraft.optionsText.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    const updated = [
      ...fixedTemplate,
      {
        id: `fixed-${Date.now()}`,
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
        updatedAt: Date.now(),
      });
      setFixedTemplate(updated);
      setNewFixedDraft({ text: '', type: 'multiple', points: 3, optionsText: '' });
      showToast('Pregunta fija guardada en la plantilla');
    } catch (err) {
      console.error(err);
      showToast('Error al guardar pregunta fija', 'error');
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
        updatedAt: Date.now(),
      });
      setFixedTemplate(updated);
      showToast('Pregunta fija quitada');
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
            <div className="bg-[#e10600] text-white font-black italic text-xl px-2.5 py-1 rounded-md">
              F1
            </div>
            <h1 className="text-lg font-black uppercase italic">
              Prode <span className="text-[#e10600]">Amigos</span>
            </h1>
          </div>

          <nav className="flex items-center gap-1">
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
          <div className="bg-[#15181e] border border-zinc-800 rounded-2xl overflow-hidden">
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
        )}

        {activeTab === 'prode' && activeFormRace && (
          <form onSubmit={handleSubmitProde} className="max-w-2xl mx-auto bg-[#15181e] border border-zinc-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-black uppercase italic">{activeFormRace.name}</h2>
              <div className="flex items-center gap-2">
                <select
                  value={selectedRaceIdForForm}
                  onChange={(e) => setSelectedRaceIdForForm(e.target.value)}
                  className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white"
                >
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.status})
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
                <p className="font-bold text-sm">#{idx + 1} {q.text}</p>
                {q.type === 'multiple' ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options || []).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setFormAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                          className={`p-2 rounded-lg border text-xs text-left flex items-center justify-between ${
                            formAnswers[q.id] === opt ? 'border-[#e10600] bg-[#e10600]/20 text-white' : 'border-zinc-700 text-zinc-300'
                          }`}
                        >
                          <span>{opt}</span>
                          {formAnswers[q.id] === opt && <Check className="w-3.5 h-3.5 text-[#e10600]" />}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={formAnswers[q.id] || ''}
                      onChange={(e) => setFormAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="O escribí tu propia respuesta..."
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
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
                <form onSubmit={handleCreateRace} className="bg-[#15181e] border border-zinc-800 rounded-2xl p-5 flex flex-wrap gap-3">
                  <input
                    type="text"
                    value={newRace.name}
                    onChange={(e) => setNewRace({ ...newRace, name: e.target.value })}
                    placeholder="Nombre del GP"
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                  <input
                    type="text"
                    value={newRace.circuit}
                    onChange={(e) => setNewRace({ ...newRace, circuit: e.target.value })}
                    placeholder="Circuito"
                    className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                  <button type="submit" className="bg-[#e10600] text-white font-bold text-sm rounded-xl px-4 py-2.5 inline-flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    Agregar GP
                  </button>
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
                          <div key={q.id} className="flex items-center justify-between text-xs bg-zinc-900 px-3 py-2 rounded-lg">
                            <span>{q.text}</span>
                            <button type="button" onClick={() => handleDeleteQuestion(race, q.id)} className="text-zinc-500 hover:text-red-400">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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
                            type="text"
                            value={newQuestionDraft.optionsText}
                            onChange={(e) => setNewQuestionDraft({ ...newQuestionDraft, optionsText: e.target.value })}
                            placeholder="Opciones separadas por coma"
                            className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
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
                    <button type="button" disabled={savingTemplate} onClick={handleAddFixedQuestion} className="px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-950 text-xs font-bold">
                      + Fija
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {fixedTemplate.map((fq) => (
                      <span key={fq.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
                        {fq.text}
                        <button type="button" onClick={() => handleDeleteFixedQuestion(fq.id)} className="text-zinc-500 hover:text-red-400">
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
