import React, { useEffect, useMemo, useState } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import {
  Trophy,
  Calendar,
  Flag,
  Users,
  Settings,
  Eye,
  EyeOff,
  LogOut,
  LogIn,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Zap,
  Sparkles,
} from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN DE ADMINISTRADORES (F1UM CABA)
// ============================================================================
const ADMIN_EMAILS = ['daniloydante11@gmail.com'];

// ============================================================================
// INICIALIZACIÓN DE FIREBASE (CON FALLBACK SEGURO)
// ============================================================================
function resolveFirebaseConfig() {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    try {
      return typeof __firebase_config === 'string'
        ? JSON.parse(__firebase_config)
        : __firebase_config;
    } catch (e) {
      console.error('Error parseando __firebase_config:', e);
    }
  }

  const envConfig = {
    apiKey: import.meta.env?.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env?.VITE_FIREBASE_APP_ID,
  };

  if (envConfig.apiKey && envConfig.projectId) {
    return envConfig;
  }

  return {
    apiKey: 'demo-key',
    authDomain: 'demo.firebaseapp.com',
    projectId: 'demo-project',
    storageBucket: 'demo.appspot.com',
    messagingSenderId: '000000000000',
    appId: '1:000000000000:web:demo',
  };
}

const firebaseConfig = resolveFirebaseConfig();
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId =
  typeof __app_id !== 'undefined' && __app_id
    ? __app_id
    : import.meta.env?.VITE_APP_ID || 'f1um-caba-2027';

// ============================================================================
// DATOS BASE 2027
// ============================================================================
const TEAMS_2027 = [
  'Mercedes',
  'Ferrari',
  'Red Bull',
  'McLaren',
  'Racing Bulls',
  'Alpine',
  'Haas',
  'Audi',
  'Williams',
  'Aston Martin',
  'Cadillac',
];

const DRIVERS_2027 = [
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

const CALENDAR_2027 = [
  {
    id: 'gp-01',
    round: 1,
    name: 'GP de Bahréin',
    circuit: 'Sakhir',
    date: '2027-03-14',
    weekendLabel: '12 al 14 de marzo',
    flag: '🇧🇭',
    hasSprint: true,
    sessions: [
      { name: 'Práctica 1', day: '12 de marzo', time: '8:30' },
      { name: 'Sprint Qualy', day: '12 de marzo', time: '12:30' },
      { name: 'Sprint', day: '13 de marzo', time: '9:00' },
      { name: 'Qualy', day: '13 de marzo', time: '13:00' },
      { name: 'Carrera', day: '14 de marzo', time: '12:00' },
    ],
  },
  { id: 'gp-02', round: 2, name: 'GP de Australia', circuit: 'Albert Park, Melbourne', date: '2027-03-07', hasSprint: false, flag: '🇦🇺', sessions: [] },
  { id: 'gp-03', round: 3, name: 'GP de China', circuit: 'Shanghai International', date: '2027-03-14', hasSprint: true, flag: '🇨🇳', sessions: [] },
  { id: 'gp-04', round: 4, name: 'GP de Japón', circuit: 'Suzuka', date: '2027-03-28', hasSprint: false, flag: '🇯🇵', sessions: [] },
  { id: 'gp-05', round: 5, name: 'GP de Arabia Saudita', circuit: 'Jeddah', date: '2027-04-18', hasSprint: false, flag: '🇸🇦', sessions: [] },
  { id: 'gp-06', round: 6, name: 'GP de Miami', circuit: 'Miami Autodrome', date: '2027-05-02', hasSprint: true, flag: '🇺🇸', sessions: [] },
  { id: 'gp-07', round: 7, name: 'GP de Canadá', circuit: 'Montreal', date: '2027-05-23', hasSprint: true, flag: '🇨🇦', sessions: [] },
  { id: 'gp-08', round: 8, name: 'GP de Mónaco', circuit: 'Montecarlo', date: '2027-06-06', hasSprint: false, flag: '🇲🇨', sessions: [] },
  { id: 'gp-09', round: 9, name: 'GP de España', circuit: 'Barcelona-Cataluña', date: '2027-06-20', hasSprint: false, flag: '🇪🇸', sessions: [] },
  { id: 'gp-10', round: 10, name: 'GP de Austria', circuit: 'Red Bull Ring', date: '2027-07-04', hasSprint: false, flag: '🇦🇹', sessions: [] },
  { id: 'gp-11', round: 11, name: 'GP de Gran Bretaña', circuit: 'Silverstone', date: '2027-07-18', hasSprint: true, flag: '🇬🇧', sessions: [] },
  { id: 'gp-12', round: 12, name: 'GP de Bélgica', circuit: 'Spa-Francorchamps', date: '2027-08-01', hasSprint: false, flag: '🇧🇪', sessions: [] },
  { id: 'gp-13', round: 13, name: 'GP de Hungría', circuit: 'Hungaroring', date: '2027-08-22', hasSprint: false, flag: '🇭🇺', sessions: [] },
  { id: 'gp-14', round: 14, name: 'GP de Países Bajos', circuit: 'Zandvoort', date: '2027-08-29', hasSprint: true, flag: '🇳🇱', sessions: [] },
  { id: 'gp-15', round: 15, name: 'GP de Italia', circuit: 'Monza', date: '2027-09-12', hasSprint: false, flag: '🇮🇹', sessions: [] },
  { id: 'gp-16', round: 16, name: 'GP de Madrid', circuit: 'IFEMA Madrid', date: '2027-09-19', hasSprint: false, flag: '🇪🇸', sessions: [] },
  { id: 'gp-17', round: 17, name: 'GP de Azerbaiyán', circuit: 'Bakú', date: '2027-10-03', hasSprint: false, flag: '🇦🇿', sessions: [] },
  { id: 'gp-18', round: 18, name: 'GP de Singapur', circuit: 'Marina Bay', date: '2027-10-10', hasSprint: true, flag: '🇸🇬', sessions: [] },
  { id: 'gp-19', round: 19, name: 'GP de Estados Unidos', circuit: 'Austin (COTA)', date: '2027-10-24', hasSprint: false, flag: '🇺🇸', sessions: [] },
  { id: 'gp-20', round: 20, name: 'GP de México', circuit: 'Hermanos Rodríguez', date: '2027-10-31', hasSprint: false, flag: '🇲🇽', sessions: [] },
  { id: 'gp-21', round: 21, name: 'GP de Brasil', circuit: 'Interlagos', date: '2027-11-14', hasSprint: false, flag: '🇧🇷', sessions: [] },
  { id: 'gp-22', round: 22, name: 'GP de Las Vegas', circuit: 'Las Vegas Strip', date: '2027-11-20', hasSprint: false, flag: '🇺🇸', sessions: [] },
  { id: 'gp-23', round: 23, name: 'GP de Qatar', circuit: 'Lusail', date: '2027-11-28', hasSprint: false, flag: '🇶🇦', sessions: [] },
  { id: 'gp-24', round: 24, name: 'GP de Abu Dabi', circuit: 'Yas Marina', date: '2027-12-05', hasSprint: false, flag: '🇦🇪', sessions: [] },
];

const DEFAULT_QUESTIONS = [
  { id: 'pole', label: 'Pole Position', type: 'driver', points: 5, options: DRIVERS_2027 },
  { id: 'p1', label: 'Ganador (P1)', type: 'driver', points: 10, options: DRIVERS_2027 },
  { id: 'p2', label: 'Segundo (P2)', type: 'driver', points: 7, options: DRIVERS_2027 },
  { id: 'p3', label: 'Tercero (P3)', type: 'driver', points: 5, options: DRIVERS_2027 },
  { id: 'fastest_lap', label: 'Vuelta Rápida', type: 'driver', points: 3, options: DRIVERS_2027 },
  { id: 'safety_car', label: '¿Habrá Safety Car?', type: 'choice', points: 4, options: ['Sí', 'No'] },
  { id: 'dnf_count', label: 'Cantidad de abandonos (aproximación)', type: 'approx', points: 6, options: [] },
];

const DEFAULT_SPRINT_QUESTIONS = [
  { id: 'sprint_pole', label: 'Sprint Pole / P1', type: 'driver', points: 4, options: DRIVERS_2027 },
  { id: 'sprint_p2', label: 'Sprint P2', type: 'driver', points: 3, options: DRIVERS_2027 },
  { id: 'sprint_p3', label: 'Sprint P3', type: 'driver', points: 2, options: DRIVERS_2027 },
];

// ============================================================================
// LOGO OFICIAL DEL REPO (/f1-logo.jpg) CON FALLBACK
// ============================================================================
function F1BrandLogo() {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div className="h-10 px-2.5 rounded bg-white flex items-center justify-center border border-zinc-700">
        <span className="font-black italic tracking-tighter text-[#E10600] text-lg leading-none">
          F1
        </span>
      </div>
    );
  }

  return (
    <img
      src="/f1-logo.jpg"
      alt="F1UM CABA Logo"
      onError={() => setImgError(true)}
      className="h-10 w-auto max-w-[120px] object-contain rounded bg-white px-1.5 py-0.5 border border-zinc-700"
    />
  );
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('standings');
  const [adminSubTab, setAdminSubTab] = useState('races');

  // Auth Modal
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Firestore collections
  const [races, setRaces] = useState([]);
  const [picks, setPicks] = useState([]);
  const [usersMeta, setUsersMeta] = useState([]);
  const [preseasonPicks, setPreseasonPicks] = useState([]);
  const [sprintTemplate, setSprintTemplate] = useState(DEFAULT_SPRINT_QUESTIONS);

  // Selección activa de carrera
  const [selectedRaceId, setSelectedRaceId] = useState('gp-01');
  const [selectedRankingRaceId, setSelectedRankingRaceId] = useState('gp-01');
  const [pickDraft, setPickDraft] = useState({});
  const [sprintDraft, setSprintDraft] = useState({});
  const [saveBanner, setSaveBanner] = useState('');

  // Pretemporada draft
  const [preseasonDraft, setPreseasonDraft] = useState({
    championDriver: DRIVERS_2027[0],
    championTeam: TEAMS_2027[0],
    biggestSurprise: TEAMS_2027[4],
  });
  const [preseasonSavedMsg, setPreseasonSavedMsg] = useState('');

  // Perfil draft
  const [profileForm, setProfileForm] = useState({
    nickname: '',
    favoriteTeam: TEAMS_2027[0],
    favoriteDriver: DRIVERS_2027[0],
  });
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  // Admin: nueva carrera / edición de preguntas & puntos
  const [newRaceForm, setNewRaceForm] = useState({
    name: '',
    circuit: '',
    date: '2027-04-01',
    hasSprint: false,
    locked: false,
  });
  const [editingRaceId, setEditingRaceId] = useState('gp-01');
  const [resultsDraft, setResultsDraft] = useState({});
  const [questionsDraft, setQuestionsDraft] = useState(DEFAULT_QUESTIONS);
  const [adminToast, setAdminToast] = useState('');
  const [expandedCalendarRaceId, setExpandedCalendarRaceId] = useState('gp-01');
  const [scheduleEditorRaceId, setScheduleEditorRaceId] = useState('gp-01');
  const [scheduleDraft, setScheduleDraft] = useState({
    date: '2027-03-14',
    flag: '🇧🇭',
    weekendLabel: '12 al 14 de marzo',
    hasSprint: true,
    sessions: [],
  });
    })();

    return () => unsubscribeAuth();
  }, []);

  // Suscripciones Firestore
  useEffect(() => {
    if (!user || user.isAnonymous) return;

    const racesRef = collection(db, 'artifacts', appId, 'public', 'data', 'races');
    const picksRef = collection(db, 'artifacts', appId, 'public', 'data', 'picks');
    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    const preseasonRef = collection(db, 'artifacts', appId, 'public', 'data', 'preseason');
    const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'sprint');

    const unsubRaces = onSnapshot(
      racesRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (list.length === 0) {
          const seeded = CALENDAR_2027.map((r) => ({
            ...r,
            locked: false,
            questions: DEFAULT_QUESTIONS,
            results: {},
            sprintResults: {},
          }));
          setRaces(seeded);
          setSelectedRaceId((prev) => prev || seeded[0].id);
          setSelectedRankingRaceId((prev) => prev || seeded[0].id);
          setEditingRaceId((prev) => prev || seeded[0].id);
        } else {
          list.sort((a, b) => (a.round || 99) - (b.round || 99));
          setRaces(list);
          setSelectedRaceId((prev) => (list.some((r) => r.id === prev) ? prev : list[0].id));
          setSelectedRankingRaceId((prev) =>
            list.some((r) => r.id === prev) ? prev : list[0].id
          );
          setEditingRaceId((prev) => (list.some((r) => r.id === prev) ? prev : list[0].id));
        }
      },
      (err) => {
        console.error('Error leyendo races:', err);
        const fallback = CALENDAR_2027.map((r) => ({
          ...r,
          locked: false,
          questions: DEFAULT_QUESTIONS,
          results: {},
          sprintResults: {},
        }));
        setRaces(fallback);
      }
    );

    const unsubPicks = onSnapshot(
      picksRef,
      (snap) => setPicks(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Error leyendo picks:', err)
    );

    const unsubUsers = onSnapshot(
      usersRef,
      (snap) => setUsersMeta(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Error leyendo users:', err)
    );

    const unsubPreseason = onSnapshot(
      preseasonRef,
      (snap) => setPreseasonPicks(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error('Error leyendo preseason:', err)
    );

    const unsubSprint = onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data().questions)) {
          setSprintTemplate(snap.data().questions);
        }
      },
      (err) => console.error('Error leyendo sprint config:', err)
    );

    return () => {
      unsubRaces();
      unsubPicks();
      unsubUsers();
      unsubPreseason();
      unsubSprint();
    };
  }, [user]);

  // Sincronizar usuario en colección users
  useEffect(() => {
    if (!user || user.isAnonymous) return;
    const ref = doc(db, 'artifacts', appId, 'public', 'data', 'users', user.uid);
    setDoc(
      ref,
      {
        uid: user.uid,
        email: (user.email || '').toLowerCase(),
        role: ADMIN_EMAILS.includes((user.email || '').toLowerCase()) ? 'admin' : 'user',
        lastSeen: Date.now(),
      },
      { merge: true }
    ).catch((err) => console.error('Error sincronizando usuario:', err));
  }, [user]);

  const currentUserMeta = useMemo(
    () => usersMeta.find((u) => u.id === user?.uid) || null,
    [usersMeta, user]
  );

  useEffect(() => {
    if (!user || user.isAnonymous) return;
    setProfileForm({
      nickname: currentUserMeta?.nickname || user.email?.split('@')[0] || '',
      favoriteTeam: currentUserMeta?.favoriteTeam || TEAMS_2027[0],
      favoriteDriver: currentUserMeta?.favoriteDriver || DRIVERS_2027[0],
    });
  }, [currentUserMeta, user]);

  const selectedRace = useMemo(
    () => races.find((r) => r.id === selectedRaceId) || races[0] || null,
    [races, selectedRaceId]
  );

  useEffect(() => {
    if (!selectedRace || !user) return;
    const existing = picks.find(
      (p) => p.raceId === selectedRace.id && p.userId === user.uid
    );
    setPickDraft(existing?.answers || {});
    setSprintDraft(existing?.sprintAnswers || {});
  }, [selectedRace, picks, user]);

  useEffect(() => {
    if (!user) return;
    const mine = preseasonPicks.find((p) => p.userId === user.uid);
    if (mine) {
      setPreseasonDraft({
        championDriver: mine.championDriver || DRIVERS_2027[0],
        championTeam: mine.championTeam || TEAMS_2027[0],
        biggestSurprise: mine.biggestSurprise || TEAMS_2027[4],
      });
    }
  }, [preseasonPicks, user]);

  useEffect(() => {
    const r = races.find((item) => item.id === editingRaceId) || races[0];
    if (!r) return;
    setResultsDraft(r.results || {});
    setQuestionsDraft(
      Array.isArray(r.questions) && r.questions.length ? r.questions : DEFAULT_QUESTIONS
    );
  }, [editingRaceId, races]);

  useEffect(() => {
    const r = races.find((item) => item.id === scheduleEditorRaceId) || races[0];
    if (!r) return;
    const base = CALENDAR_2027.find((c) => c.id === r.id);
    setScheduleDraft({
      date: r.date || base?.date || '',
      flag: r.flag || base?.flag || '🏁',
      weekendLabel: r.weekendLabel || base?.weekendLabel || r.date || '',
      hasSprint: Boolean(r.hasSprint ?? base?.hasSprint),
      sessions: Array.isArray(r.sessions)
        ? r.sessions
        : Array.isArray(base?.sessions)
        ? base.sessions
        : [],
    });
  }, [scheduleEditorRaceId, races]);
        const diff = Math.abs(Number(userAns) - Number(officialAns));
        if (diff === 0) total += Number(q.points || 0);
        else if (diff === 1) total += Math.max(1, Math.round(Number(q.points || 0) * 0.6));
        else if (diff === 2) total += Math.max(1, Math.round(Number(q.points || 0) * 0.3));
      } else if (String(userAns).trim().toLowerCase() === String(officialAns).trim().toLowerCase()) {
        total += Number(q.points || 0);
      }
    }

    if (race.hasSprint && race.sprintResults) {
      for (const sq of sprintTemplate) {
        const uAns = sprintAnswers[sq.id];
        const oAns = race.sprintResults[sq.id];
        if (oAns && uAns && String(uAns).trim().toLowerCase() === String(oAns).trim().toLowerCase()) {
          total += Number(sq.points || 0);
        }
      }
    }

    return total;
  };

  const standings = useMemo(() => {
    const map = new Map();

    const ensureEntry = (uid, fallbackEmail = '') => {
      if (!map.has(uid)) {
        const meta = usersMeta.find((u) => u.id === uid);
        map.set(uid, {
          userId: uid,
          nickname: meta?.nickname || fallbackEmail?.split('@')[0] || `Jugador ${uid.slice(0, 5)}`,
          favoriteTeam: meta?.favoriteTeam || '-',
          favoriteDriver: meta?.favoriteDriver || '-',
          points: 0,
          picksCount: 0,
        });
      }
      return map.get(uid);
    };

    for (const p of picks) {
      const race = races.find((r) => r.id === p.raceId);
      if (!race) continue;
      const entry = ensureEntry(p.userId, p.email);
      entry.points += calculateRaceScore(race, p.answers, p.sprintAnswers);
      entry.picksCount += 1;
    }

    return Array.from(map.values()).sort((a, b) => b.points - a.points);
  }, [picks, races, usersMeta, sprintTemplate]);

  const raceStandings = useMemo(() => {
    const race = races.find((r) => r.id === selectedRankingRaceId) || races[0] || null;
    if (!race) return [];

    const racePicks = picks.filter((p) => p.raceId === race.id);
    const list = racePicks.map((p) => {
      const meta = usersMeta.find((u) => u.id === p.userId);
      return {
        userId: p.userId,
        nickname: meta?.nickname || p.email?.split('@')[0] || `Jugador ${p.userId.slice(0, 5)}`,
        favoriteTeam: meta?.favoriteTeam || '-',
        favoriteDriver: meta?.favoriteDriver || '-',
        points: calculateRaceScore(race, p.answers, p.sprintAnswers),
      };
    });

    return list.sort((a, b) => b.points - a.points);
  }, [picks, races, usersMeta, selectedRankingRaceId, sprintTemplate]);

  const activeRankingRace = useMemo(
    () => races.find((r) => r.id === selectedRankingRaceId) || races[0] || null,
    [races, selectedRankingRaceId]
  );

  // Acciones Auth
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const cleanEmail = emailInput.trim().toLowerCase();
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, cleanEmail, passwordInput);
      } else {
        await createUserWithEmailAndPassword(auth, cleanEmail, passwordInput);
      }
      setAuthModalOpen(false);
      setPasswordInput('');
    } catch (err) {
      setAuthError(err?.message || 'Error de autenticación.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActiveTab('standings');
    } catch (err) {
      console.error('Error cerrando sesión:', err);
    }
  };

  // Acciones Jugador
  const handleSavePick = async (e) => {
    e.preventDefault();
    if (!user || user.isAnonymous) {
      setAuthMode('login');
      setAuthModalOpen(true);
      return;
    }
    if (!selectedRace) return;
    if (selectedRace.locked) {
      setSaveBanner('Esta carrera está bloqueada por administración.');
      return;
    }

    try {
      const pickId = `${user.uid}_${selectedRace.id}`;
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'picks', pickId),
        {
          userId: user.uid,
          email: (user.email || '').toLowerCase(),
          raceId: selectedRace.id,
          answers: pickDraft,
          sprintAnswers: sprintDraft,
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      setSaveBanner('¡Prode guardado en F1UM CABA!');
      setTimeout(() => setSaveBanner(''), 3000);
    } catch (err) {
      console.error('Error guardando prode:', err);
      setSaveBanner('Error al guardar el prode.');
    }
  };

  const handleSavePreseason = async (e) => {
    e.preventDefault();
    if (!user || user.isAnonymous) {
      setAuthMode('login');
      setAuthModalOpen(true);
      return;
    }
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'preseason', user.uid),
        {
          userId: user.uid,
          email: (user.email || '').toLowerCase(),
          ...preseasonDraft,
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      setPreseasonSavedMsg('Prode de pretemporada guardado.');
      setTimeout(() => setPreseasonSavedMsg(''), 3000);
    } catch (err) {
      console.error('Error guardando pretemporada:', err);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user || user.isAnonymous) {
      setAuthMode('login');
      setAuthModalOpen(true);
      return;
    }
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'users', user.uid),
        {
          uid: user.uid,
          email: (user.email || '').toLowerCase(),
          nickname: profileForm.nickname.trim() || user.email?.split('@')[0] || 'Jugador',
          favoriteTeam: profileForm.favoriteTeam,
          favoriteDriver: profileForm.favoriteDriver,
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      setProfileSavedMsg('Perfil actualizado.');
      setTimeout(() => setProfileSavedMsg(''), 3000);
    } catch (err) {
      console.error('Error guardando perfil:', err);
    }
  };

  // Acciones Admin
  const notifyAdmin = (msg) => {
    setAdminToast(msg);
    setTimeout(() => setAdminToast(''), 3500);
  };

  const handleSeedCalendar = async () => {
    try {
      const batch = writeBatch(db);
      CALENDAR_2027.forEach((r) => {
        const ref = doc(db, 'artifacts', appId, 'public', 'data', 'races', r.id);
        batch.set(
          ref,
          {
            ...r,
            locked: false,
            questions: DEFAULT_QUESTIONS,
            results: {},
            sprintResults: {},
          },
          { merge: true }
        );
      });
      await batch.commit();
      notifyAdmin('Calendario 2027 inicializado en Firestore.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error al inicializar calendario.');
    }
  };

  const handleCreateRace = async (e) => {
    e.preventDefault();
    if (!newRaceForm.name.trim()) return;
    const id = `gp-${Date.now()}`;
    const nextRound = races.length + 1;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', id), {
        id,
        round: nextRound,
        name: newRaceForm.name.trim(),
        circuit: newRaceForm.circuit.trim() || 'Circuito Oficial',
        date: newRaceForm.date,
        hasSprint: newRaceForm.hasSprint,
        locked: newRaceForm.locked,
        questions: DEFAULT_QUESTIONS,
        results: {},
        sprintResults: {},
      });
      setNewRaceForm({ name: '', circuit: '', date: '2027-04-01', hasSprint: false, locked: false });
      notifyAdmin('Carrera creada.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error creando carrera.');
    }
  };

  const handleToggleLock = async (race) => {
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', race.id), {
        locked: !race.locked,
      });
      notifyAdmin(`${race.name} ${!race.locked ? 'bloqueada' : 'desbloqueada'}.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRace = async (raceId) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', raceId));
      notifyAdmin('Carrera eliminada.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveRaceConfigAndResults = async () => {
    if (!editingRaceId) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'races', editingRaceId),
        {
          questions: questionsDraft,
          results: resultsDraft,
        },
        { merge: true }
      );
      notifyAdmin('Preguntas, puntajes y resultados guardados.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error guardando resultados.');
    }
  };

  const handleSaveSprintTemplate = async () => {
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'sprint'), {
        questions: sprintTemplate,
      });
      notifyAdmin('Plantilla fija de Sprint guardada.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error guardando plantilla Sprint.');
    }
  };

  const handleSaveRaceSchedule = async () => {
    if (!isAdmin || !scheduleEditorRaceId) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'races', scheduleEditorRaceId),
        {
          date: scheduleDraft.date || '',
          flag: scheduleDraft.flag || '🏁',
          weekendLabel: scheduleDraft.weekendLabel || '',
          hasSprint: Boolean(scheduleDraft.hasSprint),
          sessions: scheduleDraft.sessions || [],
        },
        { merge: true }
      );
      notifyAdmin('Fecha, sesiones, horarios y formato Sprint guardados.');
    } catch (err) {
      console.error(err);
      notifyAdmin('Error guardando sesiones del GP.');
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0b0d] text-white flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-[#E10600] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold tracking-wide text-zinc-300">
            Cargando F1UM CABA...
          </p>
        </div>
      </div>
    );
  }

  if (!user || user.isAnonymous) {
    return (
      <div className="min-h-screen bg-[#0b0b0d] text-zinc-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#141418] border border-zinc-800 border-t-4 border-t-[#E10600] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <F1BrandLogo />
            <div>
              <h1 className="text-lg font-black uppercase text-white leading-tight">
                F1UM CABA
              </h1>
              <p className="text-xs text-zinc-400">
                Iniciá sesión o registrate para acceder al prode
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
              className={`py-2 rounded-lg text-xs font-bold ${
                authMode === 'login' ? 'bg-[#E10600] text-white' : 'bg-[#0b0b0d] text-zinc-400'
              }`}
            >
              Ingresar
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
              }}
              className={`py-2 rounded-lg text-xs font-bold ${
                authMode === 'register' ? 'bg-[#E10600] text-white' : 'bg-[#0b0b0d] text-zinc-400'
              }`}
            >
              Registrarse
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Correo electrónico</label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 pr-10 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                  aria-label="Mostrar u ocultar contraseña"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold disabled:opacity-50"
            >
              {authBusy
                ? 'Procesando...'
                : authMode === 'login'
                ? 'Entrar a F1UM CABA'
                : 'Registrarme'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0d] text-zinc-100 flex flex-col">
      <header className="sticky top-0 z-30 bg-[#0b0b0d]/95 backdrop-blur border-b-2 border-[#E10600]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <F1BrandLogo />
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-wide text-white uppercase leading-tight">
                F1UM CABA
              </h1>
              <p className="text-[11px] text-zinc-400">
                Temporada 2027 • Telemetría & Prode
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveTab('prode')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition ${
                activeTab === 'prode'
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-[#141418] text-zinc-300 border-zinc-800 hover:border-[#E10600]/60'
              }`}
            >
              <Flag className="w-4 h-4" />
              Mis Prodes
            </button>

            <button
              onClick={() => setActiveTab('standings')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition ${
                activeTab === 'standings'
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-[#141418] text-zinc-300 border-zinc-800 hover:border-[#E10600]/60'
              }`}
            >
              <Trophy className="w-4 h-4" />
              Posiciones
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition ${
                activeTab === 'calendar'
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-[#141418] text-zinc-300 border-zinc-800 hover:border-[#E10600]/60'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Calendario
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition ${
                activeTab === 'profile'
                  ? 'bg-[#E10600] text-white border-[#E10600]'
                  : 'bg-[#141418] text-zinc-300 border-zinc-800 hover:border-[#E10600]/60'
              }`}
            >
              <Users className="w-4 h-4" />
              Perfil
            </button>

            {isAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 border transition ${
                  activeTab === 'admin'
                    ? 'bg-amber-500 text-zinc-950 border-amber-400'
                    : 'bg-[#141418] text-amber-300 border-amber-500/40 hover:bg-zinc-900'
                }`}
              >
                <Settings className="w-4 h-4" />
                Admin
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {user && !user.isAnonymous ? (
              <>
                <span className="hidden md:inline text-xs text-zinc-300 bg-[#141418] border border-zinc-800 px-2.5 py-1.5 rounded-lg">
                  {currentUserMeta?.nickname || user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg bg-[#141418] hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Salir
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                  setAuthModalOpen(true);
                }}
                className="px-3.5 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                Ingresar
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6">
        {/* ================= MIS PRODES ================= */}
        {activeTab === 'prode' && (
          <div className="space-y-6">
            <div className="bg-[#141418] border border-zinc-800 border-l-4 border-l-[#E10600] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black uppercase text-white">Cargar Prode</h2>
                <p className="text-xs text-zinc-400">
                  Seleccioná un Gran Premio y completá tus pronósticos antes del bloqueo.
                </p>
              </div>
              <select
                value={selectedRaceId}
                onChange={(e) => setSelectedRaceId(e.target.value)}
                className="bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white min-w-[240px]"
              >
                {races.map((r) => (
                  <option key={r.id} value={r.id}>
                    R{r.round} • {r.name} {r.locked ? '(Bloqueada)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedRace && (
              <form
                onSubmit={handleSavePick}
                className="bg-[#141418] border border-zinc-800 rounded-xl p-5 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                  <div>
                    <h3 className="text-base font-black text-white uppercase">
                      {selectedRace.name}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      {selectedRace.circuit} • {selectedRace.date}
                    </p>
                  </div>
                  {selectedRace.locked ? (
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-red-950 border border-red-700 text-red-300">
                      Bloqueada
                    </span>
                  ) : (
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-950 border border-emerald-700 text-emerald-300">
                      Abierta
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(selectedRace.questions || DEFAULT_QUESTIONS).map((q) => {
                    const isApprox = q.type === 'approx';
                    return (
                      <div
                        key={q.id}
                        className={`rounded-xl p-3.5 bg-[#0b0b0d] ${
                          isApprox
                            ? 'border-2 border-amber-400'
                            : 'border border-zinc-800'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold text-white">
                            {q.label}
                          </label>
                          <span className="text-[11px] font-bold text-[#E10600]">
                            +{q.points} pts
                          </span>
                        </div>

                        {q.type === 'approx' ? (
                          <input
                            type="number"
                            min="0"
                            max="24"
                            disabled={selectedRace.locked}
                            value={pickDraft[q.id] ?? ''}
                            onChange={(e) =>
                              setPickDraft({ ...pickDraft, [q.id]: e.target.value })
                            }
                            placeholder="Ej: 3"
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                          />
                        ) : (
                          <select
                            disabled={selectedRace.locked}
                            value={pickDraft[q.id] ?? ''}
                            onChange={(e) =>
                              setPickDraft({ ...pickDraft, [q.id]: e.target.value })
                            }
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                          >
                            <option value="">Seleccionar...</option>
                            {(q.options || []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>

                {selectedRace.hasSprint && (
                  <div className="border-t border-zinc-800 pt-4 space-y-3">
                    <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                      <Zap className="w-4 h-4" />
                      Sprint Weekend (Plantilla Fija)
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {sprintTemplate.map((sq) => (
                        <div key={sq.id} className="bg-[#0b0b0d] border border-zinc-800 rounded-xl p-3">
                          <label className="block text-xs font-semibold text-zinc-300 mb-1">
                            {sq.label} (+{sq.points} pts)
                          </label>
                          <select
                            disabled={selectedRace.locked}
                            value={sprintDraft[sq.id] ?? ''}
                            onChange={(e) =>
                              setSprintDraft({ ...sprintDraft, [sq.id]: e.target.value })
                            }
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-2 text-sm text-white"
                          >
                            <option value="">Seleccionar...</option>
                            {DRIVERS_2027.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {saveBanner && (
                  <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    {saveBanner}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={selectedRace.locked}
                  className="px-5 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] disabled:opacity-50 text-white text-sm font-bold flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Guardar Prode
                </button>
              </form>
            )}

            {/* PRODES DE PRETEMPORADA */}
            <section className="bg-[#141418] border border-zinc-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#E10600]" />
                <div>
                  <h3 className="text-base font-black uppercase text-white">
                    Prodes de Pretemporada 2027
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Pronósticos generales de campeonato, separada de la tabla de carreras.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSavePreseason} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Campeón de Pilotos</label>
                  <select
                    value={preseasonDraft.championDriver}
                    onChange={(e) =>
                      setPreseasonDraft({ ...preseasonDraft, championDriver: e.target.value })
                    }
                    className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                  >
                    {DRIVERS_2027.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Campeón de Constructores</label>
                  <select
                    value={preseasonDraft.championTeam}
                    onChange={(e) =>
                      setPreseasonDraft({ ...preseasonDraft, championTeam: e.target.value })
                    }
                    className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                  >
                    {TEAMS_2027.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Mayor Sorpresa</label>
                  <select
                    value={preseasonDraft.biggestSurprise}
                    onChange={(e) =>
                      setPreseasonDraft({ ...preseasonDraft, biggestSurprise: e.target.value })
                    }
                    className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                  >
                    {TEAMS_2027.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-3 flex items-center gap-3">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-bold"
                  >
                    Guardar Pretemporada
                  </button>
                  {preseasonSavedMsg && (
                    <span className="text-xs text-emerald-400">{preseasonSavedMsg}</span>
                  )}
                </div>
              </form>

              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400 uppercase">
                      <th className="py-2 pr-3">Jugador</th>
                      <th className="py-2 px-3">Piloto Campeón</th>
                      <th className="py-2 px-3">Constructor</th>
                      <th className="py-2 pl-3">Sorpresa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preseasonPicks.map((row) => {
                      const meta = usersMeta.find((u) => u.id === row.userId);
                      return (
                        <tr key={row.id} className="border-b border-zinc-800/60">
                          <td className="py-2 pr-3 font-semibold text-white">
                            {meta?.nickname || row.email?.split('@')[0] || row.userId.slice(0, 6)}
                          </td>
                          <td className="py-2 px-3">{row.championDriver}</td>
                          <td className="py-2 px-3">{row.championTeam}</td>
                          <td className="py-2 pl-3">{row.biggestSurprise}</td>
                        </tr>
                      );
                    })}
                    {preseasonPicks.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-4 text-center text-zinc-500">
                          Todavía no hay pronósticos de pretemporada cargados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ================= POSICIONES ================= */}
        {activeTab === 'standings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-5 lg:sticky lg:top-24 bg-[#141418] border border-zinc-800 border-l-4 border-l-[#E10600] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black uppercase text-white">
                    Tabla General
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Acumulado fijo de todas las carreras
                  </p>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-300">
                  {standings.length} jugadores
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-[11px] text-zinc-400 uppercase">
                      <th className="py-2 pr-2">#</th>
                      <th className="py-2 px-2">Jugador</th>
                      <th className="py-2 px-2 hidden sm:table-cell">Equipo</th>
                      <th className="py-2 pl-2 text-right">Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings.map((row, idx) => (
                      <tr key={row.userId} className="border-b border-zinc-800/60">
                        <td className="py-2.5 pr-2 font-black text-[#E10600]">{idx + 1}</td>
                        <td className="py-2.5 px-2 font-bold text-white">
                          <div>{row.nickname}</div>
                          <div className="text-[10px] text-zinc-400 sm:hidden">
                            {row.favoriteTeam}
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-zinc-300 hidden sm:table-cell">
                          {row.favoriteTeam}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-black text-white">
                          {row.points}
                        </td>
                      </tr>
                    ))}
                    {standings.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-zinc-500">
                          Aún no hay puntos calculados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="lg:col-span-7 bg-[#141418] border border-zinc-800 rounded-xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <h2 className="text-base font-black uppercase text-white">
                    Ranking por Carrera
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Revisá el resultado de cualquier fecha pasada o actual
                  </p>
                </div>
                <select
                  value={selectedRankingRaceId}
                  onChange={(e) => setSelectedRankingRaceId(e.target.value)}
                  className="bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-xs sm:text-sm text-white min-w-[220px]"
                >
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      R{r.round} • {r.name} ({r.date})
                    </option>
                  ))}
                </select>
              </div>

              {raceStandings.length > 0 && (
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-end pt-2 pb-1">
                  <div className="order-1 bg-gradient-to-b from-zinc-300/20 to-[#0b0b0d] border border-zinc-300/60 rounded-xl p-3 text-center h-32 sm:h-36 flex flex-col justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-zinc-200">
                      2° Plata
                    </span>
                    {raceStandings[1] ? (
                      <>
                        <div className="font-black text-xs sm:text-sm text-white truncate">
                          {raceStandings[1].nickname}
                        </div>
                        <div className="text-base sm:text-lg font-black text-zinc-200">
                          {raceStandings[1].points} pts
                        </div>
                      </>
                    ) : (
                      <div className="text-xs text-zinc-600 my-auto">—</div>
                    )}
                  </div>

                  <div className="order-2 bg-gradient-to-b from-amber-400/25 to-[#0b0b0d] border-2 border-amber-400 rounded-xl p-3.5 text-center h-40 sm:h-44 flex flex-col justify-between shadow-lg shadow-amber-500/10">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                      1° Oro
                    </span>
                    {raceStandings[0] ? (
                      <>
                        <div className="font-black text-sm sm:text-base text-white truncate">
                          {raceStandings[0].nickname}
                        </div>
                        <div className="text-xl sm:text-2xl font-black text-amber-300">
                          {raceStandings[0].points} pts
                        </div>
                      </>
                    ) : (
                      <div className="text-xs text-zinc-600 my-auto">—</div>
                    )}
                  </div>

                  <div className="order-3 bg-gradient-to-b from-amber-700/25 to-[#0b0b0d] border border-amber-700/70 rounded-xl p-3 text-center h-28 sm:h-32 flex flex-col justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-500">
                      3° Bronce
                    </span>
                    {raceStandings[2] ? (
                      <>
                        <div className="font-black text-xs sm:text-sm text-white truncate">
                          {raceStandings[2].nickname}
                        </div>
                        <div className="text-base sm:text-lg font-black text-amber-500">
                          {raceStandings[2].points} pts
                        </div>
                      </>
                    ) : (
                      <div className="text-xs text-zinc-600 my-auto">—</div>
                    )}
                  </div>
                </div>
              )}

              <div className="overflow-x-auto">
                <div className="text-xs text-zinc-400 mb-2">
                  {activeRankingRace
                    ? `${activeRankingRace.name} • ${activeRankingRace.circuit}`
                    : 'Carrera'}
                </div>
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-xs text-zinc-400 uppercase">
                      <th className="py-2 pr-3">#</th>
                      <th className="py-2 px-3">Jugador</th>
                      <th className="py-2 px-3">Piloto</th>
                      <th className="py-2 pl-3 text-right">Puntos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {raceStandings.map((row, idx) => (
                      <tr key={row.userId} className="border-b border-zinc-800/60">
                        <td className="py-2.5 pr-3 font-black text-[#E10600]">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-bold text-white">{row.nickname}</td>
                        <td className="py-2.5 px-3 text-zinc-300">{row.favoriteDriver}</td>
                        <td className="py-2.5 pl-3 text-right font-black text-white">
                          {row.points}
                        </td>
                      </tr>
                    ))}
                    {raceStandings.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-zinc-500">
                          Todavía no hay prodes cargados para esta carrera.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ================= CALENDARIO 2027 ================= */}
        {activeTab === 'calendar' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {races.map((r) => {
              const isExpanded = expandedCalendarRaceId === r.id;
              const baseMeta = CALENDAR_2027.find((c) => c.id === r.id);
              const flagEmoji = r.flag || baseMeta?.flag || '🏁';
              const weekendLabel = r.weekendLabel || baseMeta?.weekendLabel || r.date;
              const hasSprint = Boolean(r.hasSprint ?? baseMeta?.hasSprint);
              const sessions = Array.isArray(r.sessions)
                ? r.sessions
                : Array.isArray(baseMeta?.sessions)
                ? baseMeta.sessions
                : [];

              return (
                <div
                  key={r.id}
                  className="bg-[#141418] border border-zinc-800 hover:border-[#E10600]/70 rounded-xl p-4 flex flex-col justify-between gap-3 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="text-2xl leading-none shrink-0 select-none"
                          aria-hidden="true"
                        >
                          {flagEmoji}
                        </span>
                        <div className="min-w-0">
                          <span className="block font-black text-[10px] text-[#E10600] uppercase">
                            Ronda {r.round}
                          </span>
                          <h3 className="text-base font-black text-white truncate">{r.name}</h3>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-zinc-300 bg-[#0b0b0d] border border-zinc-800 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0">
                        {weekendLabel}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-400">{r.circuit}</p>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCalendarRaceId(isExpanded ? '' : r.id)
                      }
                      className="w-full text-left text-xs font-bold text-zinc-200 bg-[#0b0b0d] hover:bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 flex items-center justify-between transition"
                    >
                      <span>{isExpanded ? 'Ocultar sesiones' : 'Ver sesiones y horarios'}</span>
                      <span>{isExpanded ? '−' : '+'}</span>
                    </button>

                    {isExpanded && (
                      <div className="bg-[#0b0b0d] border border-zinc-800 rounded-lg p-3 space-y-1.5 text-xs">
                        {sessions.length > 0 ? (
                          sessions.map((s, idx) => (
                            <div
                              key={`${r.id}-s-${idx}`}
                              className="flex items-center justify-between gap-2 border-b border-zinc-800/70 last:border-b-0 pb-1.5 last:pb-0"
                            >
                              <span className="font-semibold text-white">{s.name}</span>
                              <span className="text-zinc-400 whitespace-nowrap">
                                {s.day} • {s.time}
                              </span>
                            </div>
                          ))
                        ) : (
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800 gap-2">
                    <div className="flex items-center gap-2">
                      {hasSprint ? (
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 uppercase tracking-wide">
                          Sprint
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-zinc-400">
                          Formato Clásico
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setSelectedRaceId(r.id);
                        setActiveTab('prode');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-xs font-bold"
                    >
                      Cargar Prode
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ================= PERFIL ================= */}
        {activeTab === 'profile' && (
          <div className="max-w-xl bg-[#141418] border border-zinc-800 border-l-4 border-l-[#E10600] rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-lg font-black uppercase text-white">Mi Perfil</h2>
              <p className="text-xs text-zinc-400">
                Configurá tu apodo, equipo favorito y piloto favorito para F1UM CABA.
              </p>
            </div>

            {!user || user.isAnonymous ? (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setAuthModalOpen(true);
                }}
                className="px-4 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold"
              >
                Iniciar sesión para editar perfil
              </button>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Apodo</label>
                  <input
                    type="text"
                    value={profileForm.nickname}
                    onChange={(e) => setProfileForm({ ...profileForm, nickname: e.target.value })}
                    className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Equipo favorito</label>
                  <select
                    value={profileForm.favoriteTeam}
                    onChange={(e) => setProfileForm({ ...profileForm, favoriteTeam: e.target.value })}
                    className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                  >
                    {TEAMS_2027.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Piloto favorito</label>
                  <select
                    value={profileForm.favoriteDriver}
                    onChange={(e) => setProfileForm({ ...profileForm, favoriteDriver: e.target.value })}
                    className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                  >
                    {DRIVERS_2027.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                {profileSavedMsg && (
                  <p className="text-xs text-emerald-400">{profileSavedMsg}</p>
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold"
                >
                  Guardar Perfil
                </button>
              </form>
            )}
          </div>
        )}

        {/* ================= ADMIN ================= */}
        {activeTab === 'admin' && isAdmin && (
          <div className="bg-[#141418] border border-amber-500/40 rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
              <div>
                <h2 className="text-lg font-black uppercase text-amber-400">
                  Panel Admin • F1UM CABA
                </h2>
                <p className="text-xs text-zinc-400">
                  Sesión autorizada: {user?.email}
                </p>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'races', label: 'Carreras' },
                  { id: 'score', label: 'Resultados & Puntos' },
                  { id: 'sprint', label: 'Plantilla Sprint' },
                  { id: 'users', label: 'Usuarios' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setAdminSubTab(sub.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      adminSubTab === sub.id
                        ? 'bg-amber-500 text-zinc-950 border-amber-400'
                        : 'bg-[#0b0b0d] text-zinc-300 border-zinc-700'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>

            {adminToast && (
              <div className="px-3 py-2 rounded-lg bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs font-semibold">
                {adminToast}
              </div>
            )}

            {adminSubTab === 'races' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={handleSeedCalendar}
                    className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white"
                  >
                    Sincronizar Calendario 2027 en Firestore
                  </button>
                </div>

                {/* EDITOR EXCLUSIVO ADMIN: SESIONES, HORARIOS Y SPRINT */}
                <div className="bg-[#0b0b0d] border border-amber-500/40 rounded-xl p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-black uppercase text-amber-400">
                        Sesiones y Horarios por GP (Solo Admin)
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Elegí un GP, editá bandera, rango de días, Sprint y todas sus sesiones.
                      </p>
                    </div>
                    <select
                      value={scheduleEditorRaceId}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">Fecha oficial</label>
                      <input
                        type="date"
                        value={scheduleDraft.date}
                        onChange={(e) =>
                          setScheduleDraft({ ...scheduleDraft, date: e.target.value })
                        }
                        className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">Bandera</label>
                      <input
                        type="text"
                        value={scheduleDraft.flag}
                        onChange={(e) =>
                          setScheduleDraft({ ...scheduleDraft, flag: e.target.value })
                        }
                        className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Rango del fin de semana
                      </label>
                      <input
                        type="text"
                        value={scheduleDraft.weekendLabel}
                        onChange={(e) =>
                          setScheduleDraft({ ...scheduleDraft, weekendLabel: e.target.value })
                        }
                        placeholder="Ej: 12 al 14 de marzo"
                        className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2 text-xs font-bold text-amber-300 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2.5 w-full cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(scheduleDraft.hasSprint)}
                          onChange={(e) =>
                            setScheduleDraft({ ...scheduleDraft, hasSprint: e.target.checked })
                          }
                          className="accent-amber-400"
                        />
                        Formato Sprint (cartel amarillo)
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {(scheduleDraft.sessions || []).map((s, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={s.name || ''}
                          onChange={(e) => {
                            const next = [...scheduleDraft.sessions];
                            next[idx] = { ...next[idx], name: e.target.value };
                            setScheduleDraft({ ...scheduleDraft, sessions: next });
                          }}
                          placeholder="Sesión (ej: Práctica 1)"
                          className="sm:col-span-5 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={s.day || ''}
                          onChange={(e) => {
                            const next = [...scheduleDraft.sessions];
                            next[idx] = { ...next[idx], day: e.target.value };
                            setScheduleDraft({ ...scheduleDraft, sessions: next });
                          }}
                          placeholder="Día (ej: 12 de marzo)"
                          className="sm:col-span-4 bg-[#141418] border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white"
                        />
                        <div className="sm:col-span-3 flex gap-1.5">
                          <input
                            type="text"
                            value={s.time || ''}
                            onChange={(e) => {
                              const next = [...scheduleDraft.sessions];
                              next[idx] = { ...next[idx], time: e.target.value };
                              setScheduleDraft({ ...scheduleDraft, sessions: next });
                            }}
                            placeholder="Hora (12:00)"
                            className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-2 text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = scheduleDraft.sessions.filter((_, i) => i !== idx);
                              setScheduleDraft({ ...scheduleDraft, sessions: next });
                            }}
                            className="px-2.5 rounded-lg bg-zinc-800 hover:bg-red-900 text-zinc-200"
                            title="Quitar sesión"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setScheduleDraft({
                          ...scheduleDraft,
                          sessions: [
                            ...(scheduleDraft.sessions || []),
                            { name: '', day: '', time: '' },
                          ],
                        })
                      }
                      className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Agregar sesión
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveRaceSchedule}
                      className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Guardar sesiones del GP
                    </button>
                  </div>
                </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleLock(r)}
                          className={`px-2.5 py-1 rounded font-bold ${
                            r.locked ? 'bg-red-900 text-red-200' : 'bg-emerald-900 text-emerald-200'
                          }`}
                        >
                          {r.locked ? 'Bloqueada' : 'Abierta'}
                        </button>
                        <button
                          onClick={() => handleDeleteRace(r.id)}
                          className="p-1.5 rounded bg-zinc-800 hover:bg-red-900 text-zinc-200"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminSubTab === 'score' && (
              <div className="space-y-4">
                <select
                  value={editingRaceId}
                  onChange={(e) => setEditingRaceId(e.target.value)}
                  className="bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                >
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      R{r.round} • {r.name}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {questionsDraft.map((q, idx) => (
                    <div key={q.id} className="bg-[#0b0b0d] border border-zinc-800 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">{q.label}</span>
                        <label className="text-[11px] text-zinc-400 flex items-center gap-1">
                          Pts:
                          <input
                            type="number"
                            value={q.points}
                            onChange={(e) => {
                              const next = [...questionsDraft];
                              next[idx] = { ...next[idx], points: Number(e.target.value) };
                              setQuestionsDraft(next);
                            }}
                            className="w-16 bg-[#141418] border border-zinc-700 rounded px-2 py-1 text-white"
                          />
                        </label>
                      </div>

                      {q.type === 'approx' ? (
                        <input
                          type="number"
                          value={resultsDraft[q.id] ?? ''}
                          onChange={(e) =>
                            setResultsDraft({ ...resultsDraft, [q.id]: e.target.value })
                          }
                          placeholder="Resultado oficial"
                          className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm text-white"
                        />
                      ) : (
                        <select
                          value={resultsDraft[q.id] ?? ''}
                          onChange={(e) =>
                            setResultsDraft({ ...resultsDraft, [q.id]: e.target.value })
                          }
                          className="w-full bg-[#141418] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm text-white"
                        >
                          <option value="">Sin definir</option>
                          {(q.options || []).map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleSaveRaceConfigAndResults}
                  className="px-5 py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold"
                >
                  Guardar Resultados y Puntajes
                </button>
              </div>
            )}

            {adminSubTab === 'sprint' && (
              <div className="space-y-3">
                {sprintTemplate.map((sq, idx) => (
                  <div key={sq.id} className="flex flex-wrap items-center gap-3 bg-[#0b0b0d] border border-zinc-800 rounded-lg p-3">
                    <input
                      type="text"
                      value={sq.label}
                      onChange={(e) => {
                        const next = [...sprintTemplate];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setSprintTemplate(next);
                      }}
                      className="flex-1 min-w-[180px] bg-[#141418] border border-zinc-700 rounded px-3 py-1.5 text-sm text-white"
                    />
                    <input
                      type="number"
                      value={sq.points}
                      onChange={(e) => {
                        const next = [...sprintTemplate];
                        next[idx] = { ...next[idx], points: Number(e.target.value) };
                        setSprintTemplate(next);
                      }}
                      className="w-20 bg-[#141418] border border-zinc-700 rounded px-2.5 py-1.5 text-sm text-white"
                    />
                  </div>
                ))}
                <button
                  onClick={handleSaveSprintTemplate}
                  className="px-4 py-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold"
                >
                  Guardar Plantilla Sprint
                </button>
              </div>
            )}

            {adminSubTab === 'users' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400 uppercase">
                      <th className="py-2 pr-3">Apodo</th>
                      <th className="py-2 px-3">Email</th>
                      <th className="py-2 px-3">Equipo</th>
                      <th className="py-2 pl-3">Piloto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersMeta.map((u) => (
                      <tr key={u.id} className="border-b border-zinc-800/60">
                        <td className="py-2 pr-3 font-bold text-white">{u.nickname || '-'}</td>
                        <td className="py-2 px-3">{u.email || '-'}</td>
                        <td className="py-2 px-3">{u.favoriteTeam || '-'}</td>
                        <td className="py-2 pl-3">{u.favoriteDriver || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141418] border border-zinc-700 border-t-4 border-t-[#E10600] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black uppercase text-white">
                {authMode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'} • F1UM CABA
              </h3>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Cerrar
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`py-2 rounded-lg text-xs font-bold ${
                  authMode === 'login' ? 'bg-[#E10600] text-white' : 'bg-[#0b0b0d] text-zinc-400'
                }`}
              >
                Ingresar
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`py-2 rounded-lg text-xs font-bold ${
                  authMode === 'register' ? 'bg-[#E10600] text-white' : 'bg-[#0b0b0d] text-zinc-400'
                }`}
              >
                Registrarse
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Correo electrónico</label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Contraseña</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full bg-[#0b0b0d] border border-zinc-700 rounded-lg px-3 py-2 pr-10 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <div className="text-xs text-red-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold disabled:opacity-50"
              >
                {authBusy
                  ? 'Procesando...'
                  : authMode === 'login'
                  ? 'Entrar a F1UM CABA'
                  : 'Registrarme'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
