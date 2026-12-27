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
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import {
  Trophy,
  Flag,
  Calendar,
  Settings,
  Plus,
  Trash2,
  CheckCircle2,
  Users,
  Sparkles,
  LogOut,
  LogIn,
  ShieldCheck,
  AlertCircle,
  ChevronRight,
  Award,
  Layers,
  Eye,
  EyeOff,
  Edit3,
  Save,
  Link2,
} from 'lucide-react';

// ============================================================================
// CONFIGURACIÓN DE FIREBASE (Variables de entorno / Fallback seguro)
// ============================================================================
const firebaseConfig = (() => {
  try {
    if (typeof __firebase_config !== 'undefined' && __firebase_config) {
      return JSON.parse(__firebase_config);
    }
  } catch (e) {
    console.warn('No se pudo parsear __firebase_config:', e);
  }
  return {
    apiKey: import.meta?.env?.VITE_FIREBASE_API_KEY || 'AIzaSyCJniw54nJYfN1cihR8sbPtzsOJumFZfVI',
    authDomain: import.meta?.env?.VITE_FIREBASE_AUTH_DOMAIN || 'f1um-caba.firebaseapp.com',
    projectId: import.meta?.env?.VITE_FIREBASE_PROJECT_ID || 'f1um-caba',
    storageBucket: import.meta?.env?.VITE_FIREBASE_STORAGE_BUCKET || 'f1um-caba.firebasestorage.app',
    messagingSenderId: import.meta?.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || '493262365071',
    appId: import.meta?.env?.VITE_FIREBASE_APP_ID || '1:493262365071:web:57045c92c61e57c9d3ebfa',
    measurementId: import.meta?.env?.VITE_FIREBASE_MEASUREMENT_ID || 'G-GDWNWT5J6Q',
  };
})();

const appId = typeof __app_id !== 'undefined' && __app_id ? __app_id : 'prode-f1-default';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ============================================================================
// CONSTANTES Y DATOS BASE
// ============================================================================
const ADMIN_EMAILS = ['admin@f1prode.com']; // Agregá tu correo de admin si querés acceso automático

const DRIVERS_2027 = [
  'Max Verstappen', 'Lando Norris', 'Charles Leclerc', 'Lewis Hamilton',
  'Oscar Piastri', 'George Russell', 'Carlos Sainz', 'Fernando Alonso',
  'Kimi Antonelli', 'Alex Albon', 'Pierre Gasly', 'Esteban Ocon',
  'Oliver Bearman', 'Liam Lawson', 'Isack Hadjar', 'Gabriel Bortoleto',
  'Franco Colapinto', 'Nico Hülkenberg', 'Lance Stroll', 'Yuki Tsunoda',
  'Valtteri Bottas', 'Sergio Pérez',
];

const TEAMS_2027 = [
  'Red Bull Racing', 'Ferrari', 'McLaren', 'Mercedes',
  'Aston Martin', 'Alpine', 'Williams', 'Racing Bulls',
  'Haas F1 Team', 'Audi', 'Cadillac',
];

const NUMBERS_1_TO_22 = Array.from({ length: 22 }, (_, i) => String(i + 1));

// Calendario 2027 con horarios estimados adaptados a Argentina (ART, UTC-3)
const CALENDAR_2027 = [
  { id: '2027-aus', round: 1, name: 'GP de Australia', circuit: 'Albert Park, Melbourne', flag: '🇦🇺', dates: '5 - 7 Mar 2027', isSprint: false, sessions: { quali: 'Sáb 02:00 ART', sprint: null, race: 'Dom 01:00 ART' } },
  { id: '2027-chn', round: 2, name: 'GP de China', circuit: 'Shanghai International Circuit', flag: '🇨🇳', dates: '12 - 14 Mar 2027', isSprint: true, sessions: { quali: 'Vie 04:00 ART', sprint: 'Sáb 00:00 ART', race: 'Dom 04:00 ART' } },
  { id: '2027-jpn', round: 3, name: 'GP de Japón', circuit: 'Suzuka Circuit', flag: '🇯🇵', dates: '26 - 28 Mar 2027', isSprint: false, sessions: { quali: 'Sáb 03:00 ART', sprint: null, race: 'Dom 02:00 ART' } },
  { id: '2027-bhr', round: 4, name: 'GP de Bahréin', circuit: 'Bahrain International Circuit', flag: '🇧🇭', dates: '9 - 11 Abr 2027', isSprint: false, sessions: { quali: 'Sáb 13:00 ART', sprint: null, race: 'Dom 12:00 ART' } },
  { id: '2027-sau', round: 5, name: 'GP de Arabia Saudita', circuit: 'Jeddah Corniche Circuit', flag: '🇸🇦', dates: '16 - 18 Abr 2027', isSprint: false, sessions: { quali: 'Sáb 14:00 ART', sprint: null, race: 'Dom 14:00 ART' } },
  { id: '2027-mia', round: 6, name: 'GP de Miami', circuit: 'Miami International Autodrome', flag: '🇺🇸', dates: '30 Abr - 2 May 2027', isSprint: true, sessions: { quali: 'Vie 17:30 ART', sprint: 'Sáb 13:00 ART', race: 'Dom 17:00 ART' } },
  { id: '2027-can', round: 7, name: 'GP de Canadá', circuit: 'Circuit Gilles Villeneuve', flag: '🇨🇦', dates: '21 - 23 May 2027', isSprint: false, sessions: { quali: 'Sáb 17:00 ART', sprint: null, race: 'Dom 15:00 ART' } },
  { id: '2027-mon', round: 8, name: 'GP de Mónaco', circuit: 'Circuit de Monaco', flag: '🇲🇨', dates: '4 - 6 Jun 2027', isSprint: false, sessions: { quali: 'Sáb 11:00 ART', sprint: null, race: 'Dom 10:00 ART' } },
  { id: '2027-esp', round: 9, name: 'GP de España', circuit: 'Circuit de Barcelona-Catalunya', flag: '🇪🇸', dates: '18 - 20 Jun 2027', isSprint: false, sessions: { quali: 'Sáb 11:00 ART', sprint: null, race: 'Dom 10:00 ART' } },
  { id: '2027-aut', round: 10, name: 'GP de Austria', circuit: 'Red Bull Ring', flag: '🇦🇹', dates: '2 - 4 Jul 2027', isSprint: true, sessions: { quali: 'Vie 11:30 ART', sprint: 'Sáb 07:00 ART', race: 'Dom 10:00 ART' } },
  { id: '2027-gbr', round: 11, name: 'GP de Gran Bretaña', circuit: 'Silverstone Circuit', flag: '🇬🇧', dates: '16 - 18 Jul 2027', isSprint: false, sessions: { quali: 'Sáb 11:00 ART', sprint: null, race: 'Dom 11:00 ART' } },
  { id: '2027-bel', round: 12, name: 'GP de Bélgica', circuit: 'Circuit de Spa-Francorchamps', flag: '🇧🇪', dates: '30 Jul - 1 Ago 2027', isSprint: false, sessions: { quali: 'Sáb 11:00 ART', sprint: null, race: 'Dom 10:00 ART' } },
  { id: '2027-hun', round: 13, name: 'GP de Hungría', circuit: 'Hungaroring', flag: '🇭🇺', dates: '13 - 15 Ago 2027', isSprint: false, sessions: { quali: 'Sáb 11:00 ART', sprint: null, race: 'Dom 10:00 ART' } },
  { id: '2027-ned', round: 14, name: 'GP de Países Bajos', circuit: 'Circuit Zandvoort', flag: '🇳🇱', dates: '27 - 29 Ago 2027', isSprint: true, sessions: { quali: 'Vie 11:30 ART', sprint: 'Sáb 07:00 ART', race: 'Dom 10:00 ART' } },
  { id: '2027-ita', round: 15, name: 'GP de Italia', circuit: 'Autodromo Nazionale Monza', flag: '🇮🇹', dates: '10 - 12 Sep 2027', isSprint: false, sessions: { quali: 'Sáb 11:00 ART', sprint: null, race: 'Dom 10:00 ART' } },
  { id: '2027-mad', round: 16, name: 'GP de Madrid', circuit: 'IFEMA Madrid Circuit', flag: '🇪🇸', dates: '24 - 26 Sep 2027', isSprint: false, sessions: { quali: 'Sáb 11:00 ART', sprint: null, race: 'Dom 10:00 ART' } },
  { id: '2027-aze', round: 17, name: 'GP de Azerbaiyán', circuit: 'Baku City Circuit', flag: '🇦🇿', dates: '8 - 10 Oct 2027', isSprint: false, sessions: { quali: 'Sáb 09:00 ART', sprint: null, race: 'Dom 08:00 ART' } },
  { id: '2027-sin', round: 18, name: 'GP de Singapur', circuit: 'Marina Bay Street Circuit', flag: '🇸🇬', dates: '22 - 24 Oct 2027', isSprint: true, sessions: { quali: 'Vie 10:00 ART', sprint: 'Sáb 06:00 ART', race: 'Dom 09:00 ART' } },
  { id: '2027-usa', round: 19, name: 'GP de Estados Unidos', circuit: 'Circuit of the Americas', flag: '🇺🇸', dates: '5 - 7 Nov 2027', isSprint: false, sessions: { quali: 'Sáb 19:00 ART', sprint: null, race: 'Dom 17:00 ART' } },
  { id: '2027-mex', round: 20, name: 'GP de México', circuit: 'Autódromo Hermanos Rodríguez', flag: '🇲🇽', dates: '12 - 14 Nov 2027', isSprint: false, sessions: { quali: 'Sáb 19:00 ART', sprint: null, race: 'Dom 17:00 ART' } },
  { id: '2027-bra', round: 21, name: 'GP de Brasil', circuit: 'Interlagos, São Paulo', flag: '🇧🇷', dates: '26 - 28 Nov 2027', isSprint: true, sessions: { quali: 'Vie 15:30 ART', sprint: 'Sáb 11:00 ART', race: 'Dom 14:00 ART' } },
  { id: '2027-lvg', round: 22, name: 'GP de Las Vegas', circuit: 'Las Vegas Strip Circuit', flag: '🇺🇸', dates: '3 - 5 Dic 2027', isSprint: false, sessions: { quali: 'Sáb 05:00 ART', sprint: null, race: 'Dom 01:00 ART' } },
  { id: '2027-qat', round: 23, name: 'GP de Qatar', circuit: 'Lusail International Circuit', flag: '🇶🇦', dates: '10 - 12 Dic 2027', isSprint: false, sessions: { quali: 'Sáb 14:00 ART', sprint: null, race: 'Dom 13:00 ART' } },
  { id: '2027-abu', round: 24, name: 'GP de Abu Dabi', circuit: 'Yas Marina Circuit', flag: '🇦🇪', dates: '17 - 19 Dic 2027', isSprint: false, sessions: { quali: 'Sáb 11:00 ART', sprint: null, race: 'Dom 10:00 ART' } },
];

// Preguntas base de carrera (sin "(Aproximación 1 al 22)" en los textos)
const DEFAULT_BASE_QUESTIONS = [
  { id: 'pole', label: 'Pole Position', type: 'multiple', points: 10, isApprox: false, options: DRIVERS_2027 },
  { id: 'winner', label: 'Ganador de la Carrera', type: 'multiple', points: 25, isApprox: false, options: DRIVERS_2027 },
  { id: 'podium2', label: '2° Puesto', type: 'multiple', points: 15, isApprox: false, options: DRIVERS_2027 },
  { id: 'podium3', label: '3° Puesto', type: 'multiple', points: 15, isApprox: false, options: DRIVERS_2027 },
  { id: 'fastestLap', label: 'Vuelta Rápida', type: 'multiple', points: 8, isApprox: false, options: DRIVERS_2027 },
  { id: 'dnfCount', label: '¿Cuántos abandonos habrá?', type: 'aproximacion', points: 10, isApprox: true, options: NUMBERS_1_TO_22 },
  { id: 'lappedCount', label: '¿Cuántos pilotos quedarán doblados?', type: 'aproximacion', points: 10, isApprox: true, options: NUMBERS_1_TO_22 },
];

// Sin datos semilla para que nunca reaparezcan Australia, China ni Fran
const SEED_RACES = [];
const SEED_PREDICTIONS = [];

// ============================================================================
// COMPONENTE DEL LOGO REAL (con fallback al SVG si aún no subiste /f1-logo.jpg)
// ============================================================================
function F1BrandLogo() {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <div className="h-11 sm:h-12 px-2.5 py-1 rounded-xl bg-white flex items-center justify-center shadow-md border border-zinc-200 shrink-0">
        <img
          src="/f1-logo.jpg"
          alt="Formula 1"
          onError={() => setImgFailed(true)}
          className="h-full w-auto object-contain"
        />
      </div>
    );
  }

  return (
    <div className="h-11 sm:h-12 px-3 py-1.5 rounded-xl bg-white flex items-center gap-2 shadow-md border border-zinc-200 shrink-0">
      <svg viewBox="0 0 120 40" className="h-7 w-auto" aria-label="F1 Logo">
        <path d="M4 32 L34 8 L108 8 L99 16 L40 16 L34 21 L88 21 L80 28 L29 28 L24 32 Z" fill="#e11d48" />
        <path d="M104 8 L116 8 L96 32 L84 32 Z" fill="#18181b" />
      </svg>
      <span className="text-zinc-900 font-black tracking-tight text-sm">Formula 1</span>
    </div>
  );
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('prode'); // 'prode' | 'standings' | 'calendar' | 'admin'
  const [adminSubTab, setAdminSubTab] = useState('races'); // 'races' | 'score' | 'sprint' | 'users'

  const [races, setRaces] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [usersMeta, setUsersMeta] = useState([]);
  const [sprintTemplate, setSprintTemplate] = useState([]);

  // Estado de autenticación
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authForm, setAuthForm] = useState({ email: '', password: '', nickname: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Estado de "Mis Prodes"
  const [selectedRaceIdForForm, setSelectedRaceIdForForm] = useState('');
  const [answers, setAnswers] = useState({});
  const [customInputs, setCustomInputs] = useState({});
  const [submitMessage, setSubmitMessage] = useState('');

  // Estado de Tablas de Posiciones
  const [standingsMode, setStandingsMode] = useState('championship'); // 'championship' | 'preseason'

  // Estado de Admin - Crear / Editar GP
  const [newRace, setNewRace] = useState({
    name: '',
    circuit: '',
    flag: '🏁',
    date: '',
    status: 'Abierto',
    isSprint: false,
    isPreseason: false,
    calendarId: '',
    sessions: null,
  });
  const [editingRaceId, setEditingRaceId] = useState(null);
  const [newQuestion, setNewQuestion] = useState({
    label: '',
    type: 'multiple',
    points: 10,
    isApprox: false,
    optionsText: DRIVERS_2027.join(', '),
  });
  const [selectedRaceForScoring, setSelectedRaceForScoring] = useState('');
  const [adminMessage, setAdminMessage] = useState('');

  // Estado de Admin - Plantilla Sprint fija editable
  const [newSprintQuestion, setNewSprintQuestion] = useState({
    label: '',
    type: 'multiple',
    points: 8,
    isApprox: false,
    optionsText: DRIVERS_2027.join(', '),
  });

  // ==========================================================================
  // EFECTOS: AUTH PERSISTENTE Y LISTENERS DE FIRESTORE
  // ==========================================================================
  useEffect(() => {
    const initAuth = async () => {
      try {
        await setPersistence(auth, browserLocalPersistence);
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Error al inicializar autenticación:', err);
        setLoading(false);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && !currentUser.isAnonymous) {
        const userRef = doc(db, 'artifacts', appId, 'public', 'data', 'users', currentUser.uid);
        setDoc(
          userRef,
          {
            uid: currentUser.uid,
            email: currentUser.email || '',
            nickname: currentUser.displayName || currentUser.email?.split('@')[0] || 'Jugador',
            updatedAt: Date.now(),
          },
          { merge: true }
        ).catch((e) => console.error('Error guardando perfil:', e));
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const racesRef = collection(db, 'artifacts', appId, 'public', 'data', 'races');
    const predsRef = collection(db, 'artifacts', appId, 'public', 'data', 'predictions');
    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    const sprintTplRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'sprintTemplate');

    const unsubRaces = onSnapshot(
      racesRef,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setRaces(list);
        setLoading(false);
      },
      (err) => {
        console.error('Error leyendo carreras:', err);
        setLoading(false);
      }
    );

    const unsubPreds = onSnapshot(
      predsRef,
      (snap) => {
        setPredictions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error('Error leyendo pronósticos:', err)
    );

    const unsubUsers = onSnapshot(
      usersRef,
      (snap) => {
        setUsersMeta(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error('Error leyendo usuarios:', err)
    );

    const unsubTpl = onSnapshot(
      sprintTplRef,
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data().questions)) {
          setSprintTemplate(snap.data().questions);
        } else {
          setSprintTemplate([]);
        }
      },
      (err) => console.error('Error leyendo plantilla sprint:', err)
    );

    return () => {
      unsubRaces();
      unsubPreds();
      unsubUsers();
      unsubTpl();
    };
  }, []);

  // Sincronizar carrera seleccionada en Mis Prodes y Admin Scoring
  useEffect(() => {
    if (!selectedRaceIdForForm && races.length > 0) {
      const openRace = races.find((r) => r.status === 'Abierto') || races[0];
      setSelectedRaceIdForForm(openRace.id);
    }
    if (!selectedRaceForScoring && races.length > 0) {
      setSelectedRaceForScoring(races[0].id);
    }
  }, [races, selectedRaceIdForForm, selectedRaceForScoring]);

  // Cargar pronóstico previo del usuario para la carrera seleccionada
  useEffect(() => {
    if (!user || !selectedRaceIdForForm) return;
    const existing = predictions.find(
      (p) => p.raceId === selectedRaceIdForForm && p.userId === user.uid
    );
    if (existing?.answers) {
      setAnswers(existing.answers);
    } else {
      setAnswers({});
    }
  }, [user, selectedRaceIdForForm, predictions]);

  // ==========================================================================
  // PERMISOS Y IDENTIDAD DEL USUARIO
  // ==========================================================================
  const currentUserMeta = useMemo(() => {
    if (!user) return null;
    return usersMeta.find((u) => u.id === user.uid) || null;
  }, [user, usersMeta]);

  const isAdmin = useMemo(() => {
    if (!user || user.isAnonymous) return false;
    const email = (user.email || '').toLowerCase();
    return ADMIN_EMAILS.includes(email) || currentUserMeta?.role === 'admin';
  }, [user, currentUserMeta]);

  const playerDisplayName = useMemo(() => {
    if (!user || user.isAnonymous) return 'Invitado';
    return (
      currentUserMeta?.nickname ||
      user.displayName ||
      (user.email ? user.email.split('@')[0] : 'Jugador')
    );
  }, [user, currentUserMeta]);

  // ==========================================================================
  // HANDLERS DE AUTENTICACIÓN
  // ==========================================================================
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const email = authForm.email.trim();
      const password = authForm.password;
      if (authMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const nick = authForm.nickname.trim() || email.split('@')[0];
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'users', cred.user.uid),
          {
            uid: cred.user.uid,
            email,
            nickname: nick,
            role: ADMIN_EMAILS.includes(email.toLowerCase()) ? 'admin' : 'user',
            createdAt: Date.now(),
          },
          { merge: true }
        );
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setAuthModalOpen(false);
      setAuthForm({ email: '', password: '', nickname: '' });
    } catch (err) {
      console.error('Error de autenticación:', err);
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setAuthError('Ese correo ya está registrado. Cambiá a "Ingresar".');
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setAuthError('Correo o contraseña incorrectos.');
      } else if (code === 'auth/weak-password') {
        setAuthError('La contraseña debe tener al menos 6 caracteres.');
      } else {
        setAuthError(err?.message || 'No se pudo completar el inicio de sesión.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await signInAnonymously(auth);
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
    }
  };

  // ==========================================================================
  // HANDLERS DE PRODE (PARTICIPAR)
  // ==========================================================================
  const selectedRace = useMemo(
    () => races.find((r) => r.id === selectedRaceIdForForm) || null,
    [races, selectedRaceIdForForm]
  );

  const handleSelectAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmitPrediction = async (e) => {
    e.preventDefault();
    setSubmitMessage('');
    if (!user || user.isAnonymous) {
      setAuthModalOpen(true);
      setSubmitMessage('Iniciá sesión con tu cuenta para guardar tu prode.');
      return;
    }
    if (!selectedRace) return;
    if (selectedRace.status !== 'Abierto') {
      setSubmitMessage('Este GP no está abierto para pronósticos.');
      return;
    }

    try {
      const predId = `${selectedRace.id}__${user.uid}`;
      const existing = predictions.find((p) => p.id === predId);
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'predictions', predId),
        {
          raceId: selectedRace.id,
          userId: user.uid,
          playerName: playerDisplayName,
          answers,
          manualPoints: existing?.manualPoints ?? null,
          points: existing?.points ?? 0,
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      setSubmitMessage('¡Tu prode se guardó correctamente!');
    } catch (err) {
      console.error('Error guardando prode:', err);
      setSubmitMessage('Error al guardar el prode. Revisá permisos de Firestore.');
    }
  };

  // ==========================================================================
  // HANDLERS DE ADMIN (CARRERAS, PREGUNTAS, PUNTUACIÓN, SPRINT, USUARIOS)
  // ==========================================================================
  const handleLinkCalendarRace = (calId) => {
    const cal = CALENDAR_2027.find((c) => c.id === calId);
    if (!cal) {
      setNewRace((prev) => ({ ...prev, calendarId: '', sessions: null }));
      return;
    }
    setNewRace((prev) => ({
      ...prev,
      calendarId: cal.id,
      name: cal.name,
      circuit: cal.circuit,
      flag: cal.flag,
      date: cal.dates,
      isSprint: cal.isSprint,
      sessions: cal.sessions,
    }));
  };

  const handleCreateOrUpdateRace = async (e) => {
    e.preventDefault();
    setAdminMessage('');
    if (!newRace.name.trim()) return;

    try {
      const sprintExtraQuestions = newRace.isSprint ? sprintTemplate : [];
      const mergedQuestions = editingRaceId
        ? undefined
        : [...DEFAULT_BASE_QUESTIONS, ...sprintExtraQuestions];

      if (editingRaceId) {
        const target = races.find((r) => r.id === editingRaceId);
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', editingRaceId), {
          name: newRace.name.trim(),
          circuit: newRace.circuit.trim(),
          flag: newRace.flag || '🏁',
          date: newRace.date.trim(),
          status: newRace.status,
          isSprint: Boolean(newRace.isSprint),
          isPreseason: Boolean(newRace.isPreseason),
          calendarId: newRace.calendarId || '',
          sessions: newRace.sessions || target?.sessions || null,
        });
        setEditingRaceId(null);
        setAdminMessage('GP actualizado.');
      } else {
        const slug = `${newRace.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', slug), {
          name: newRace.name.trim(),
          circuit: newRace.circuit.trim(),
          flag: newRace.flag || '🏁',
          date: newRace.date.trim(),
          status: newRace.status,
          isSprint: Boolean(newRace.isSprint),
          isPreseason: Boolean(newRace.isPreseason),
          calendarId: newRace.calendarId || '',
          sessions: newRace.sessions || null,
          questions: mergedQuestions,
          correctAnswers: {},
          createdAt: Date.now(),
        });
        setSelectedRaceForScoring(slug);
        setAdminMessage('GP creado y publicado.');
      }

      setNewRace({
        name: '',
        circuit: '',
        flag: '🏁',
        date: '',
        status: 'Abierto',
        isSprint: false,
        isPreseason: false,
        calendarId: '',
        sessions: null,
      });
    } catch (err) {
      console.error('Error guardando GP:', err);
      setAdminMessage('No se pudo guardar el GP.');
    }
  };

  const handleStartEditRace = (race) => {
    setEditingRaceId(race.id);
    setNewRace({
      name: race.name || '',
      circuit: race.circuit || '',
      flag: race.flag || '🏁',
      date: race.date || '',
      status: race.status || 'Abierto',
      isSprint: Boolean(race.isSprint),
      isPreseason: Boolean(race.isPreseason),
      calendarId: race.calendarId || '',
      sessions: race.sessions || null,
    });
    setAdminSubTab('races');
  };

  const handleDeleteRace = async (raceId) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', raceId));
      if (selectedRaceIdForForm === raceId) setSelectedRaceIdForForm('');
      if (selectedRaceForScoring === raceId) setSelectedRaceForScoring('');
      setAdminMessage('GP eliminado.');
    } catch (err) {
      console.error('Error eliminando GP:', err);
    }
  };

  const handleAddQuestionToRace = async (raceId) => {
    const race = races.find((r) => r.id === raceId);
    if (!race || !newQuestion.label.trim()) return;

    const options =
      newQuestion.type === 'positions_1_22'
        ? NUMBERS_1_TO_22
        : newQuestion.optionsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

    const qObj = {
      id: `q_${Date.now()}`,
      label: newQuestion.label.trim(),
      type: newQuestion.type === 'positions_1_22' ? 'aproximacion' : newQuestion.type,
      points: Number(newQuestion.points) || 5,
      isApprox: Boolean(newQuestion.isApprox || newQuestion.type === 'positions_1_22'),
      options,
    };

    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', raceId), {
        questions: [...(race.questions || []), qObj],
      });
      setNewQuestion({
        label: '',
        type: 'multiple',
        points: 10,
        isApprox: false,
        optionsText: DRIVERS_2027.join(', '),
      });
      setAdminMessage('Pregunta agregada.');
    } catch (err) {
      console.error('Error agregando pregunta:', err);
    }
  };

  const handleUpdateQuestionField = async (raceId, questionId, patch) => {
    const race = races.find((r) => r.id === raceId);
    if (!race) return;
    const updatedQuestions = (race.questions || []).map((q) =>
      q.id === questionId ? { ...q, ...patch } : q
    );
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', raceId), {
        questions: updatedQuestions,
      });
    } catch (err) {
      console.error('Error actualizando pregunta:', err);
    }
  };

  const handleDeleteQuestionFromRace = async (raceId, questionId) => {
    const race = races.find((r) => r.id === raceId);
    if (!race) return;
    const updatedQuestions = (race.questions || []).filter((q) => q.id !== questionId);
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', raceId), {
        questions: updatedQuestions,
      });
    } catch (err) {
      console.error('Error eliminando pregunta:', err);
    }
  };

  const handleSetCorrectAnswer = async (raceId, questionId, value) => {
    const race = races.find((r) => r.id === raceId);
    if (!race) return;
    const nextCorrect = { ...(race.correctAnswers || {}), [questionId]: value };
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'races', raceId), {
        correctAnswers: nextCorrect,
      });
    } catch (err) {
      console.error('Error guardando respuesta oficial:', err);
    }
  };

  const handleRecalculateRacePoints = async (raceId) => {
    const race = races.find((r) => r.id === raceId);
    if (!race) return;
    const correct = race.correctAnswers || {};
    const questions = race.questions || [];
    const racePreds = predictions.filter((p) => p.raceId === raceId);

    try {
      for (const pred of racePreds) {
        if (typeof pred.manualPoints === 'number' && !Number.isNaN(pred.manualPoints)) {
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', pred.id), {
            points: pred.manualPoints,
          });
          continue;
        }

        let total = 0;
        for (const q of questions) {
          const official = correct[q.id];
          const userAns = pred.answers?.[q.id];
          if (!official || !userAns) continue;

          if (q.isApprox || q.type === 'aproximacion') {
            const diff = Math.abs(Number(official) - Number(userAns));
            if (!Number.isNaN(diff)) {
              if (diff === 0) total += Number(q.points || 0);
              else if (diff === 1) total += Math.round(Number(q.points || 0) * 0.6);
              else if (diff <= 3) total += Math.round(Number(q.points || 0) * 0.3);
            }
          } else if (String(official).trim().toLowerCase() === String(userAns).trim().toLowerCase()) {
            total += Number(q.points || 0);
          }
        }

        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', pred.id), {
          points: total,
        });
      }
      setAdminMessage('Puntos recalculados para todos los participantes.');
    } catch (err) {
      console.error('Error recalculando puntos:', err);
    }
  };

  const handleSetManualPoints = async (predId, value) => {
    const num = value === '' ? null : Number(value);
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'predictions', predId), {
        manualPoints: num,
        points: num !== null && !Number.isNaN(num) ? num : 0,
      });
    } catch (err) {
      console.error('Error asignando puntos manuales:', err);
    }
  };

  // Plantilla Sprint fija editable
  const handleAddSprintTemplateQuestion = async () => {
    if (!newSprintQuestion.label.trim()) return;
    const options =
      newSprintQuestion.type === 'positions_1_22'
        ? NUMBERS_1_TO_22
        : newSprintQuestion.optionsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

    const qObj = {
      id: `sq_${Date.now()}`,
      label: newSprintQuestion.label.trim(),
      type: newSprintQuestion.type === 'positions_1_22' ? 'aproximacion' : newSprintQuestion.type,
      points: Number(newSprintQuestion.points) || 8,
      isApprox: Boolean(newSprintQuestion.isApprox || newSprintQuestion.type === 'positions_1_22'),
      options,
    };

    const nextTpl = [...sprintTemplate, qObj];
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'sprintTemplate'),
        { questions: nextTpl },
        { merge: true }
      );
      setSprintTemplate(nextTpl);
      setNewSprintQuestion({
        label: '',
        type: 'multiple',
        points: 8,
        isApprox: false,
        optionsText: DRIVERS_2027.join(', '),
      });
      setAdminMessage('Pregunta agregada a la plantilla Sprint.');
    } catch (err) {
      console.error('Error guardando plantilla Sprint:', err);
    }
  };

  const handleDeleteSprintTemplateQuestion = async (qId) => {
    const nextTpl = sprintTemplate.filter((q) => q.id !== qId);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'config', 'sprintTemplate'),
        { questions: nextTpl },
        { merge: true }
      );
      setSprintTemplate(nextTpl);
    } catch (err) {
      console.error('Error borrando pregunta de plantilla Sprint:', err);
    }
  };

  const handleToggleUserRole = async (uid, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', uid), {
        role: nextRole,
      });
    } catch (err) {
      console.error('Error cambiando rol:', err);
    }
  };

  // ==========================================================================
  // TABLAS DE POSICIONES (CAMPEONATO VS PRETEMPORADA SEPARADA)
  // ==========================================================================
  const { championshipStandings, preseasonStandings } = useMemo(() => {
    const raceMap = new Map(races.map((r) => [r.id, r]));
    const champTotals = new Map();
    const preTotals = new Map();

    for (const pred of predictions) {
      const race = raceMap.get(pred.raceId);
      if (!race) continue;
      const targetMap = race.isPreseason ? preTotals : champTotals;
      const name = pred.playerName || 'Jugador';
      const current = targetMap.get(pred.userId) || {
        userId: pred.userId,
        playerName: name,
        points: 0,
        racesCount: 0,
      };
      current.points += Number(pred.points || 0);
      current.racesCount += 1;
      targetMap.set(pred.userId, current);
    }

    const sortFn = (a, b) => b.points - a.points || b.racesCount - a.racesCount;
    return {
      championshipStandings: Array.from(champTotals.values()).sort(sortFn),
      preseasonStandings: Array.from(preTotals.values()).sort(sortFn),
    };
  }, [races, predictions]);

  const scoringRace = useMemo(
    () => races.find((r) => r.id === selectedRaceForScoring) || null,
    [races, selectedRaceForScoring]
  );

  // ==========================================================================
  // RENDER
  // ==========================================================================
  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-zinc-300">
          <Sparkles className="w-5 h-5 text-rose-500 animate-spin" />
          <span className="text-sm font-medium">Cargando Prode F1...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <F1BrandLogo />
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white leading-tight">
                Prode Amigos
              </h1>
              <p className="text-[11px] text-zinc-400">Temporada 2027 • Hora Argentina (ART)</p>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveTab('prode')}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-1.5 transition ${
                activeTab === 'prode'
                  ? 'bg-rose-600 text-white'
                  : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <Flag className="w-4 h-4" />
              Mis Prodes
            </button>
            <button
              onClick={() => setActiveTab('standings')}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-1.5 transition ${
                activeTab === 'standings'
                  ? 'bg-rose-600 text-white'
                  : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <Trophy className="w-4 h-4" />
              Posiciones
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-1.5 transition ${
                activeTab === 'calendar'
                  ? 'bg-rose-600 text-white'
                  : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Calendario 2027
            </button>
            {isAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-1.5 transition ${
                  activeTab === 'admin'
                    ? 'bg-amber-500 text-zinc-950 font-semibold'
                    : 'bg-zinc-900 text-amber-300 hover:bg-zinc-800'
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
                <span className="text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-xl">
                  {playerDisplayName} {isAdmin ? '• Admin' : ''}
                </span>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800"
                  title="Cerrar sesión"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                  setAuthModalOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                Iniciar sesión
              </button>
            )}
          </div>
        </div>
      </header>

      {/* CONTENIDO */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6">
        {/* ======================== TAB: MIS PRODES ======================== */}
        {activeTab === 'prode' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">Participar en un Prode</h2>
                <p className="text-sm text-zinc-400">
                  Elegí un GP publicado (incluye prodes de Pretemporada).
                </p>
              </div>
              {races.length > 0 && (
                <select
                  value={selectedRaceIdForForm}
                  onChange={(e) => setSelectedRaceIdForForm(e.target.value)}
                  className="bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2 text-sm text-white"
                >
                  {races.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.flag || '🏁'} {r.name} ({r.status}) {r.isPreseason ? '[Pretemporada]' : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {!selectedRace ? (
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-8 text-center text-zinc-400">
                No hay GPs cargados todavía. Creá uno desde <strong>Admin → Carreras</strong>.
              </div>
            ) : (
              <form onSubmit={handleSubmitPrediction} className="space-y-4">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{selectedRace.flag || '🏁'}</span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-bold text-white">{selectedRace.name}</h3>
                        {selectedRace.isSprint && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full border border-rose-500 text-rose-300 font-semibold">
                            SPRINT
                          </span>
                        )}
                        {selectedRace.isPreseason && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full border border-sky-400 text-sky-300 font-semibold">
                            PRETEMPORADA (Tabla aparte)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400">
                        {selectedRace.circuit} • {selectedRace.date}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      selectedRace.status === 'Abierto'
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {selectedRace.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(selectedRace.questions || []).map((q) => {
                    const currentVal = answers[q.id] || '';
                    const isApproxQ = Boolean(q.isApprox || q.type === 'aproximacion');
                    const options = Array.isArray(q.options) ? q.options : [];

                    return (
                      <div
                        key={q.id}
                        className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <label className="text-sm font-semibold text-white block">
                              {q.label}
                            </label>
                            {isApproxQ && (
                              <span className="inline-block text-[11px] font-medium text-amber-300 border border-amber-400 rounded-md px-2 py-0.5">
                                Aproximación
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 px-2.5 py-1 rounded-lg shrink-0">
                            +{q.points || 0} pts
                          </span>
                        </div>

                        {options.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                            {options.map((opt) => {
                              const active = currentVal === opt;
                              return (
                                <button
                                  type="button"
                                  key={opt}
                                  onClick={() => handleSelectAnswer(q.id, opt)}
                                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                                    active
                                      ? 'bg-rose-600 text-white border-rose-500'
                                      : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        ) : null}

                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Otra respuesta / escribir manualmente..."
                            value={customInputs[q.id] ?? (options.includes(currentVal) ? '' : currentVal)}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCustomInputs((prev) => ({ ...prev, [q.id]: val }));
                              handleSelectAnswer(q.id, val);
                            }}
                            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {submitMessage && (
                  <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {submitMessage}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={selectedRace.status !== 'Abierto'}
                    className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-semibold text-sm flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Guardar mi Prode
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ======================== TAB: POSICIONES ======================== */}
        {activeTab === 'standings' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">Tablas de Posiciones</h2>
                <p className="text-sm text-zinc-400">
                  La pretemporada se suma en una tabla aparte y no afecta el campeonato.
                </p>
              </div>
              <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                <button
                  onClick={() => setStandingsMode('championship')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                    standingsMode === 'championship'
                      ? 'bg-rose-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Campeonato 2027
                </button>
                <button
                  onClick={() => setStandingsMode('preseason')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                    standingsMode === 'preseason'
                      ? 'bg-sky-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Pretemporada (Aparte)
                </button>
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-950 text-zinc-400 text-xs uppercase border-b border-zinc-800">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Jugador</th>
                    <th className="py-3 px-4">Prodes</th>
                    <th className="py-3 px-4 text-right">Puntos</th>
                  </tr>
                </thead>
                <tbody>
                  {(standingsMode === 'championship'
                    ? championshipStandings
                    : preseasonStandings
                  ).map((row, idx) => (
                    <tr key={row.userId} className="border-b border-zinc-800/60 last:border-none">
                      <td className="py-3 px-4 font-bold text-zinc-400">{idx + 1}</td>
                      <td className="py-3 px-4 font-semibold text-white">{row.playerName}</td>
                      <td className="py-3 px-4 text-zinc-400">{row.racesCount}</td>
                      <td className="py-3 px-4 text-right font-bold text-rose-400">{row.points}</td>
                    </tr>
                  ))}
                  {(standingsMode === 'championship'
                    ? championshipStandings
                    : preseasonStandings
                  ).length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-zinc-500">
                        Todavía no hay puntos registrados en esta tabla.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================== TAB: CALENDARIO 2027 ======================== */}
        {activeTab === 'calendar' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-white">Calendario Fórmula 1 2027</h2>
              <p className="text-sm text-zinc-400">
                Horarios adaptados a Argentina (ART). Vinculá cualquier GP directo a tu prode.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CALENDAR_2027.map((gp) => {
                const linkedRace = races.find((r) => r.calendarId === gp.id);
                return (
                  <div
                    key={gp.id}
                    className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-start gap-3.5"
                  >
                    <div className="w-12 h-12 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-2xl shrink-0">
                      {gp.flag}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-zinc-400">
                          Ronda {gp.round} • {gp.dates}
                        </span>
                        {gp.isSprint && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-400 text-amber-300">
                            SPRINT
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-white truncate">{gp.name}</h3>
                      <p className="text-xs text-zinc-400 truncate">{gp.circuit}</p>
                      <div className="text-[11px] text-zinc-300 pt-1 flex flex-wrap gap-x-3 gap-y-1">
                        <span>Qualy: {gp.sessions.quali}</span>
                        {gp.sessions.sprint && <span>Sprint: {gp.sessions.sprint}</span>}
                        <span>Carrera: {gp.sessions.race}</span>
                      </div>

                      <div className="pt-2">
                        {linkedRace ? (
                          <button
                            onClick={() => {
                              setSelectedRaceIdForForm(linkedRace.id);
                              setActiveTab('prode');
                            }}
                            className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            Vinculado • Ir al Prode
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        ) : isAdmin ? (
                          <button
                            onClick={() => {
                              handleLinkCalendarRace(gp.id);
                              setActiveTab('admin');
                              setAdminSubTab('races');
                            }}
                            className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Vincular y crear Prode
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================== TAB: ADMIN ======================== */}
        {activeTab === 'admin' && isAdmin && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <h2 className="text-xl font-bold text-white">Panel de Administración</h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'races', label: 'Carreras y Preguntas' },
                  { id: 'score', label: 'Puntuar' },
                  { id: 'sprint', label: 'Plantilla Sprint' },
                  { id: 'users', label: 'Usuarios' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setAdminSubTab(t.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                      adminSubTab === t.id
                        ? 'bg-amber-400 text-zinc-950'
                        : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {adminMessage && (
              <div className="bg-amber-500/10 border border-amber-400/40 text-amber-200 px-4 py-2.5 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {adminMessage}
              </div>
            )}

            {/* SUBTAB: CARRERAS Y PREGUNTAS */}
            {adminSubTab === 'races' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateOrUpdateRace}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4"
                >
                  <h3 className="text-base font-bold text-white">
                    {editingRaceId ? 'Editar GP' : 'Crear nuevo GP / Prode'}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <select
                      value={newRace.calendarId}
                      onChange={(e) => handleLinkCalendarRace(e.target.value)}
                      className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                    >
                      <option value="">Vincular desde Calendario 2027 (opcional)</option>
                      {CALENDAR_2027.map((gp) => (
                        <option key={gp.id} value={gp.id}>
                          {gp.flag} R{gp.round} - {gp.name}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      required
                      placeholder="Nombre (ej: Test Pretemporada / GP Japón)"
                      value={newRace.name}
                      onChange={(e) => setNewRace({ ...newRace, name: e.target.value })}
                      className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                    />

                    <input
                      type="text"
                      placeholder="Circuito"
                      value={newRace.circuit}
                      onChange={(e) => setNewRace({ ...newRace, circuit: e.target.value })}
                      className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                    />

                    <input
                      type="text"
                      placeholder="Bandera (ej: 🇯🇵)"
                      value={newRace.flag}
                      onChange={(e) => setNewRace({ ...newRace, flag: e.target.value })}
                      className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                    />

                    <input
                      type="text"
                      placeholder="Fechas (ej: 26 - 28 Mar 2027)"
                      value={newRace.date}
                      onChange={(e) => setNewRace({ ...newRace, date: e.target.value })}
                      className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                    />

                    <select
                      value={newRace.status}
                      onChange={(e) => setNewRace({ ...newRace, status: e.target.value })}
                      className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                    >
                      <option value="Abierto">Abierto</option>
                      <option value="Cerrado">Cerrado</option>
                      <option value="Finalizado">Finalizado</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-5 text-sm text-zinc-200">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newRace.isSprint}
                        onChange={(e) => setNewRace({ ...newRace, isSprint: e.target.checked })}
                      />
                      Fin de semana Sprint (aplica tu plantilla fija)
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newRace.isPreseason}
                        onChange={(e) => setNewRace({ ...newRace, isPreseason: e.target.checked })}
                      />
                      Prode de Pretemporada (tabla separada)
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold"
                    >
                      {editingRaceId ? 'Guardar cambios' : 'Crear GP'}
                    </button>
                    {editingRaceId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRaceId(null);
                          setNewRace({
                            name: '',
                            circuit: '',
                            flag: '🏁',
                            date: '',
                            status: 'Abierto',
                            isSprint: false,
                            isPreseason: false,
                            calendarId: '',
                            sessions: null,
                          });
                        }}
                        className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-sm"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>

                {/* Lista de GPs y edición de preguntas/opciones/puntos */}
                <div className="space-y-4">
                  {races.map((race) => (
                    <div
                      key={race.id}
                      className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{race.flag || '🏁'}</span>
                          <div>
                            <h4 className="font-bold text-white">{race.name}</h4>
                            <p className="text-xs text-zinc-400">
                              {race.status} • {race.isPreseason ? 'Pretemporada' : 'Campeonato'}
                              {race.isSprint ? ' • Sprint' : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStartEditRace(race)}
                            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-white flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Editar
                          </button>
                          <button
                            onClick={() => handleDeleteRace(race.id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 text-xs text-rose-200 flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Borrar
                          </button>
                        </div>
                      </div>

                      {/* Preguntas del GP */}
                      <div className="space-y-2">
                        {(race.questions || []).map((q) => (
                          <div
                            key={q.id}
                            className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <input
                                type="text"
                                value={q.label}
                                onChange={(e) =>
                                  handleUpdateQuestionField(race.id, q.id, { label: e.target.value })
                                }
                                className="flex-1 min-w-[200px] bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white"
                              />
                              <div className="flex items-center gap-2">
                                <label className="text-xs text-zinc-400 flex items-center gap-1">
                                  Pts:
                                  <input
                                    type="number"
                                    value={q.points ?? 0}
                                    onChange={(e) =>
                                      handleUpdateQuestionField(race.id, q.id, {
                                        points: Number(e.target.value),
                                      })
                                    }
                                    className="w-16 bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-xs text-white"
                                  />
                                </label>
                                <label className="text-xs text-amber-300 flex items-center gap-1">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(q.isApprox)}
                                    onChange={(e) =>
                                      handleUpdateQuestionField(race.id, q.id, {
                                        isApprox: e.target.checked,
                                      })
                                    }
                                  />
                                  Aprox
                                </label>
                                <button
                                  onClick={() => handleDeleteQuestionFromRace(race.id, q.id)}
                                  className="text-rose-400 hover:text-rose-300 p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <input
                              type="text"
                              value={(q.options || []).join(', ')}
                              onChange={(e) =>
                                handleUpdateQuestionField(race.id, q.id, {
                                  options: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                })
                              }
                              placeholder="Opciones separadas por coma"
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1 text-[11px] text-zinc-300"
                            />
                          </div>
                        ))}
                      </div>

                      {/* Agregar pregunta a este GP */}
                      <div className="bg-zinc-950/70 border border-dashed border-zinc-700 rounded-xl p-3 grid grid-cols-1 md:grid-cols-4 gap-2">
                        <input
                          type="text"
                          placeholder="Nueva pregunta..."
                          value={newQuestion.label}
                          onChange={(e) => setNewQuestion({ ...newQuestion, label: e.target.value })}
                          className="bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                        <select
                          value={newQuestion.type}
                          onChange={(e) => setNewQuestion({ ...newQuestion, type: e.target.value })}
                          className="bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        >
                          <option value="multiple">Opción múltiple</option>
                          <option value="aproximacion">Aproximación</option>
                          <option value="positions_1_22">Posiciones 1 al 22</option>
                        </select>
                        <input
                          type="number"
                          placeholder="Puntos"
                          value={newQuestion.points}
                          onChange={(e) =>
                            setNewQuestion({ ...newQuestion, points: Number(e.target.value) })
                          }
                          className="bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddQuestionToRace(race.id)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold py-1.5"
                        >
                          + Agregar pregunta
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUBTAB: PUNTUAR */}
            {adminSubTab === 'score' && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <select
                    value={selectedRaceForScoring}
                    onChange={(e) => setSelectedRaceForScoring(e.target.value)}
                    className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                  >
                    {races.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.flag || '🏁'} {r.name}
                      </option>
                    ))}
                  </select>

                  {scoringRace && (
                    <button
                      onClick={() => handleRecalculateRacePoints(scoringRace.id)}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold"
                    >
                      Recalcular puntos
                    </button>
                  )}
                </div>

                {scoringRace && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(scoringRace.questions || []).map((q) => (
                        <div
                          key={q.id}
                          className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-1.5"
                        >
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-white">{q.label}</span>
                            <span className="text-rose-400">{q.points || 0} pts</span>
                          </div>
                          <input
                            type="text"
                            value={scoringRace.correctAnswers?.[q.id] || ''}
                            onChange={(e) =>
                              handleSetCorrectAnswer(scoringRace.id, q.id, e.target.value)
                            }
                            placeholder="Respuesta oficial..."
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-sm font-bold text-white">Participantes</h4>
                      {predictions
                        .filter((p) => p.raceId === scoringRace.id)
                        .map((pred) => (
                          <div
                            key={pred.id}
                            className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3"
                          >
                            <span className="text-sm font-medium text-white">
                              {pred.playerName}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-zinc-400">
                                Calculado: <strong className="text-rose-400">{pred.points || 0}</strong>
                              </span>
                              <input
                                type="number"
                                placeholder="Manual"
                                defaultValue={pred.manualPoints ?? ''}
                                onBlur={(e) => handleSetManualPoints(pred.id, e.target.value)}
                                className="w-24 bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-xs text-white"
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* SUBTAB: PLANTILLA SPRINT */}
            {adminSubTab === 'sprint' && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white">
                    Plantilla fija para carreras Sprint
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Creá las preguntas extra que quieras aplicar cuando marques un GP como Sprint.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Pregunta Sprint..."
                    value={newSprintQuestion.label}
                    onChange={(e) =>
                      setNewSprintQuestion({ ...newSprintQuestion, label: e.target.value })
                    }
                    className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <select
                    value={newSprintQuestion.type}
                    onChange={(e) =>
                      setNewSprintQuestion({ ...newSprintQuestion, type: e.target.value })
                    }
                    className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="multiple">Opción múltiple</option>
                    <option value="aproximacion">Aproximación</option>
                    <option value="positions_1_22">Posiciones 1 al 22</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Puntos"
                    value={newSprintQuestion.points}
                    onChange={(e) =>
                      setNewSprintQuestion({ ...newSprintQuestion, points: Number(e.target.value) })
                    }
                    className="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddSprintTemplateQuestion}
                    className="bg-amber-400 hover:bg-amber-300 text-zinc-950 rounded-xl text-xs font-bold py-2"
                  >
                    Agregar a plantilla
                  </button>
                </div>

                <div className="space-y-2">
                  {sprintTemplate.map((q) => (
                    <div
                      key={q.id}
                      className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-amber-400" />
                        <span className="text-sm text-white">{q.label}</span>
                        <span className="text-xs text-zinc-400">({q.points} pts)</span>
                      </div>
                      <button
                        onClick={() => handleDeleteSprintTemplateQuestion(q.id)}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {sprintTemplate.length === 0 && (
                    <p className="text-xs text-zinc-500 py-4 text-center">
                      No hay preguntas en la plantilla Sprint todavía.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* SUBTAB: USUARIOS */}
            {adminSubTab === 'users' && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-950 text-zinc-400 text-xs uppercase border-b border-zinc-800">
                    <tr>
                      <th className="py-3 px-4">Usuario</th>
                      <th className="py-3 px-4">Correo</th>
                      <th className="py-3 px-4">Rol</th>
                      <th className="py-3 px-4 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersMeta.map((u) => (
                      <tr key={u.id} className="border-b border-zinc-800/60 last:border-none">
                        <td className="py-3 px-4 text-white font-medium">{u.nickname || 'Jugador'}</td>
                        <td className="py-3 px-4 text-zinc-400">{u.email || '-'}</td>
                        <td className="py-3 px-4 text-amber-300">{u.role || 'user'}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleToggleUserRole(u.id, u.role)}
                            className="px-3 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-white"
                          >
                            {u.role === 'admin' ? 'Quitar Admin' : 'Hacer Admin'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* MODAL LOGIN / REGISTRO */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {authMode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
              </h3>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="text-zinc-400 hover:text-white text-sm"
              >
                Cerrar
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'register' && (
                <input
                  type="text"
                  required
                  placeholder="Tu apodo (ej: Agus)"
                  value={authForm.nickname}
                  onChange={(e) => setAuthForm({ ...authForm, nickname: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              )}
              <input
                type="email"
                required
                placeholder="Correo electrónico"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Contraseña"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="text-zinc-400 hover:text-white absolute right-3 top-2.5"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {authError && (
                <p className="text-xs text-rose-400 bg-rose-950/50 border border-rose-800 rounded-xl px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-semibold text-sm"
              >
                {authBusy
                  ? 'Procesando...'
                  : authMode === 'login'
                    ? 'Ingresar'
                    : 'Registrarme'}
              </button>
            </form>

            <div className="text-center text-xs text-zinc-400">
              {authMode === 'login' ? (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                  }}
                  className="hover:text-white underline"
                >
                  ¿No tenés cuenta? Registrate
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className="hover:text-white underline"
                >
                  ¿Ya tenés cuenta? Iniciá sesión
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
