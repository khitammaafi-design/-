import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Calculator, 
  Gamepad2, 
  User as UserIcon, 
  Trophy, 
  ArrowRight, 
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  XCircle,
  Users,
  LogOut,
  Languages
} from 'lucide-react';
import { User, Subject, Lesson, Exercise } from './types';
import { generateLesson } from './services/gemini';
import Markdown from 'react-markdown';

// --- Translations ---

const translations = {
  ar: {
    appName: 'المعلم الصغير',
    welcome: 'مرحباً بك في رحلة التعلم الممتعة!',
    namePlaceholder: 'ما اسمك يا بطل؟',
    agePlaceholder: 'كم عمرك؟',
    levelLabel: 'المستوى',
    levels: {
      beginner: 'مبتدئ (الروضة)',
      intermediate: 'متوسط (الابتدائي)',
      advanced: 'متقدم'
    },
    startJourney: 'ابدأ الرحلة',
    loading: 'جاري التحميل...',
    preparingLesson: 'المعلم الصغير يجهز لك الدرس...',
    hello: 'أهلاً يا',
    whatToLearn: 'ماذا تريد أن تتعلم اليوم؟',
    achievements: 'إنجازاتك الأخيرة',
    noAchievements: 'ابدأ أول درس لك لتحصل على أوسمة!',
    subjects: {
      arabic: 'اللغة العربية',
      math: 'الحساب',
      games: 'ألعاب ذكاء'
    },
    backToHome: 'العودة للرئيسية',
    testKnowledge: 'اختبر معلوماتك!',
    question: 'سؤال',
    of: 'من',
    wellDone: 'أحسنت يا بطل!',
    score: 'لقد حصلت على درجة',
    finishLesson: 'إنهاء الدرس',
    groupRoom: 'غرفة الدرس الجماعي',
    participants: 'المشاركون الآن:',
    you: 'أنت',
    waitTeacher: 'انتظر المعلم لبدء الدرس الجماعي...',
    preparedBy: 'إعداد الطالبتان: فجر جوادي ومعافي ختام',
    errorLoading: 'خطأ في تحميل الدرس'
  },
  en: {
    appName: 'Little Teacher',
    welcome: 'Welcome to the fun learning journey!',
    namePlaceholder: 'What is your name, hero?',
    agePlaceholder: 'How old are you?',
    levelLabel: 'Level',
    levels: {
      beginner: 'Beginner (KG)',
      intermediate: 'Intermediate (Primary)',
      advanced: 'Advanced'
    },
    startJourney: 'Start Journey',
    loading: 'Loading...',
    preparingLesson: 'Little Teacher is preparing your lesson...',
    hello: 'Hello,',
    whatToLearn: 'What do you want to learn today?',
    achievements: 'Your Recent Achievements',
    noAchievements: 'Start your first lesson to earn badges!',
    subjects: {
      arabic: 'Arabic Language',
      math: 'Math',
      games: 'Brain Games'
    },
    backToHome: 'Back to Home',
    testKnowledge: 'Test your knowledge!',
    question: 'Question',
    of: 'of',
    wellDone: 'Well done, hero!',
    score: 'You got a score of',
    finishLesson: 'Finish Lesson',
    groupRoom: 'Group Lesson Room',
    participants: 'Participants Now:',
    you: 'You',
    waitTeacher: 'Wait for the teacher to start the group lesson...',
    preparedBy: 'Prepared by: Fajr Jawadi and Moafi Khitam',
    errorLoading: 'Error loading lesson'
  }
};

type Language = 'ar' | 'en';

// --- Components ---

const LanguageToggle = ({ lang, setLang }: { lang: Language, setLang: (l: Language) => void }) => (
  <button 
    onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
    className="flex items-center gap-2 bg-white/50 px-3 py-2 rounded-xl border border-slate-200 hover:bg-white transition-colors"
  >
    <Languages className="w-4 h-4" />
    <span className="font-bold text-sm">{lang === 'ar' ? 'English' : 'العربية'}</span>
  </button>
);

const FloatingShapes = () => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
    <motion.div
      animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
      transition={{ duration: 5, repeat: Infinity }}
      className="absolute top-10 left-10 w-20 h-20 bg-primary/20 rounded-3xl rotate-12"
    />
    <motion.div
      animate={{ y: [0, 20, 0], rotate: [0, -15, 0] }}
      transition={{ duration: 7, repeat: Infinity }}
      className="absolute bottom-20 right-10 w-32 h-32 bg-secondary/20 rounded-full"
    />
    <motion.div
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 4, repeat: Infinity }}
      className="absolute top-1/2 right-20 w-16 h-16 bg-accent/30 rounded-lg -rotate-45"
    />
    <motion.div
      animate={{ x: [0, 30, 0] }}
      transition={{ duration: 6, repeat: Infinity }}
      className="absolute top-1/4 left-1/4 w-12 h-12 bg-blue-400/20 rounded-full"
    />
  </div>
);

const Onboarding = ({ onComplete, lang, setLang }: { onComplete: (user: User) => void, lang: Language, setLang: (l: Language) => void }) => {
  const t = translations[lang];
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [level, setLevel] = useState('مبتدئ');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !age) return;
    setLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, age: parseInt(age), level }),
      });
      const user = await res.json();
      localStorage.setItem('edu_user_id', user.id);
      onComplete(user);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative z-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto mt-10 card text-center"
      >
        <div className="flex justify-end mb-4">
          <LanguageToggle lang={lang} setLang={setLang} />
        </div>
        
        <div className="mb-6 relative">
          <div className="absolute -top-6 -left-6 w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg border-4 border-white z-20 animate-bounce">
            <span className="text-4xl">✏️</span>
          </div>
          <motion.div
            initial={{ scale: 0.8, rotate: -5 }}
            animate={{ scale: 1, rotate: 0 }}
            className="relative"
          >
            <img 
              src="https://picsum.photos/seed/happy-kid-teacher/600/400"
              alt="Happy Little Teacher"
              className="w-full h-56 object-cover rounded-[3rem] mb-6 shadow-2xl border-8 border-white"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 rounded-[3rem] border-4 border-dashed border-primary/30 m-2 pointer-events-none"></div>
          </motion.div>
          <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-secondary rounded-full flex items-center justify-center shadow-lg border-4 border-white z-20">
            <Trophy className="text-white w-10 h-10" />
          </div>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-black text-primary mb-2 drop-shadow-sm">{t.appName}</h1>
          <p className="text-slate-500 font-bold">{t.welcome}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder={t.namePlaceholder}
            className="w-full p-4 rounded-2xl border-4 border-slate-50 focus:border-primary outline-none transition-all text-lg font-bold"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder={t.agePlaceholder}
            className="w-full p-4 rounded-2xl border-4 border-slate-50 focus:border-primary outline-none transition-all text-lg font-bold"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            required
          />
          <select 
            className="w-full p-4 rounded-2xl border-4 border-slate-50 focus:border-primary outline-none transition-all text-lg font-bold appearance-none bg-white"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="مبتدئ">{t.levels.beginner}</option>
            <option value="متوسط">{t.levels.intermediate}</option>
            <option value="متقدم">{t.levels.advanced}</option>
          </select>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary text-xl py-5 flex items-center justify-center gap-3"
          >
            {loading ? t.loading : t.startJourney}
            {lang === 'ar' ? <ArrowLeft className="w-7 h-7" /> : <ArrowRight className="w-7 h-7" />}
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t-4 border-slate-50 text-sm text-slate-400 font-bold">
          {t.preparedBy}
        </div>
      </motion.div>
    </div>
  );
};

const Dashboard = ({ user, onSelectSubject, onLogout, lang, setLang }: { user: User, onSelectSubject: (s: Subject) => void, onLogout: () => void, lang: Language, setLang: (l: Language) => void }) => {
  const t = translations[lang];
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <header className="flex justify-between items-center mb-12">
        <div>
          <h2 className="text-3xl font-black text-slate-800">{t.hello} {user.name}! 👋</h2>
          <p className="text-slate-500">{t.whatToLearn}</p>
        </div>
        <div className="flex gap-3 items-center">
          <LanguageToggle lang={lang} setLang={setLang} />
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
            <Trophy className="text-accent w-5 h-5" />
            <span className="font-bold">{user.progress?.length || 0}</span>
          </div>
          <button onClick={onLogout} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelectSubject('arabic')}
          className="card bg-blue-50 border-blue-100 flex flex-col items-center gap-4 text-blue-600"
        >
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
            <BookOpen className="w-8 h-8" />
          </div>
          <span className="text-xl font-black">{t.subjects.arabic}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelectSubject('math')}
          className="card bg-green-50 border-green-100 flex flex-col items-center gap-4 text-green-600"
        >
          <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
            <Calculator className="w-8 h-8" />
          </div>
          <span className="text-xl font-black">{t.subjects.math}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelectSubject('games')}
          className="card bg-purple-50 border-purple-100 flex flex-col items-center gap-4 text-purple-600"
        >
          <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center">
            <Gamepad2 className="w-8 h-8" />
          </div>
          <span className="text-xl font-black">{t.subjects.games}</span>
        </motion.button>
      </div>

      <div className="mt-12">
        <h3 className="text-xl font-bold mb-4">{t.achievements}</h3>
        {user.progress && user.progress.length > 0 ? (
          <div className="space-y-3">
            {user.progress.slice(-3).reverse().map((p, i) => (
              <div key={i} className="bg-white p-4 rounded-2xl flex justify-between items-center shadow-sm border border-slate-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 rounded-lg">
                    {p.subject === 'arabic' ? <BookOpen className="w-5 h-5 text-blue-500" /> : <Calculator className="w-5 h-5 text-green-500" />}
                  </div>
                  <span className="font-bold">{p.lesson_title}</span>
                </div>
                <span className="text-primary font-black">%{p.score}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-white/50 rounded-3xl border-2 border-dashed border-slate-200 text-slate-400">
            {t.noAchievements}
          </div>
        )}
      </div>
    </div>
  );
};

const LessonView = ({ user, subject, onBack, onComplete, lang }: { user: User, subject: Subject, onBack: () => void, onComplete: (score: number, title: string) => void, lang: Language }) => {
  const t = translations[lang];
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'content' | 'exercises' | 'result'>('content');
  const [currentExercise, setCurrentExercise] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    const fetchLesson = async () => {
      const topic = subject === 'arabic' ? (lang === 'ar' ? 'الحروف والكلمات' : 'Letters and Words') : (lang === 'ar' ? 'الجمع والطرح البسيط' : 'Simple Addition and Subtraction');
      const data = await generateLesson(subject, user.level, topic, lang);
      setLesson(data);
      setLoading(false);
    };
    fetchLesson();
  }, [subject, user.level, lang]);

  const handleAnswer = (option: string) => {
    if (selectedOption) return;
    setSelectedOption(option);
    const correct = option === lesson?.exercises[currentExercise].correctAnswer;
    setIsCorrect(correct);
    if (correct) setScore(s => s + 1);

    setTimeout(() => {
      if (currentExercise < (lesson?.exercises.length || 0) - 1) {
        setCurrentExercise(c => c + 1);
        setSelectedOption(null);
        setIsCorrect(null);
      } else {
        setStep('result');
      }
    }, 1500);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
        className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full"
      />
      <p className="text-xl font-bold text-primary animate-pulse">{t.preparingLesson}</p>
    </div>
  );

  if (!lesson) return <div>{t.errorLoading}</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <button onClick={onBack} className="mb-6 flex items-center gap-2 text-slate-500 hover:text-primary transition-colors">
        {lang === 'ar' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        <span>{t.backToHome}</span>
      </button>

      <AnimatePresence mode="wait">
        {step === 'content' && (
          <motion.div 
            key="content"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="card"
          >
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="text-accent w-8 h-8" />
              <h2 className="text-3xl font-black text-primary">{lesson.title}</h2>
            </div>
            
            <div className="prose prose-lg max-w-none mb-8 text-slate-700 leading-relaxed">
              <Markdown>{lesson.content}</Markdown>
            </div>

            <div className="bg-accent/10 p-6 rounded-2xl border-2 border-accent/20 mb-8">
              <h3 className="font-bold text-accent-dark mb-2">{lang === 'ar' ? 'نبذة عن الدرس:' : 'Lesson Summary:'}</h3>
              <p className="text-slate-600 italic">{lesson.summary}</p>
            </div>

            <button 
              onClick={() => setStep('exercises')}
              className="w-full btn-primary py-4 text-xl flex items-center justify-center gap-2"
            >
              {t.testKnowledge}
              <Gamepad2 className="w-6 h-6" />
            </button>
          </motion.div>
        )}

        {step === 'exercises' && (
          <motion.div 
            key="exercises"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card"
          >
            <div className="flex justify-between items-center mb-8">
              <span className="text-slate-400 font-bold">{t.question} {currentExercise + 1} {t.of} {lesson.exercises.length}</span>
              <div className="flex gap-1">
                {lesson.exercises.map((_, i) => (
                  <div key={i} className={`w-3 h-3 rounded-full ${i <= currentExercise ? 'bg-primary' : 'bg-slate-200'}`} />
                ))}
              </div>
            </div>

            <h3 className="text-2xl font-black mb-8 text-center">{lesson.exercises[currentExercise].question}</h3>

            <div className="grid grid-cols-1 gap-4">
              {lesson.exercises[currentExercise].options.map((option, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAnswer(option)}
                  className={`p-5 rounded-2xl text-xl font-bold border-2 transition-all flex items-center justify-between
                    ${selectedOption === option 
                      ? (isCorrect ? 'bg-green-50 border-green-500 text-green-700' : 'bg-red-50 border-red-500 text-red-700')
                      : 'bg-white border-slate-100 hover:border-primary text-slate-700'
                    }`}
                >
                  {option}
                  {selectedOption === option && (
                    isCorrect ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 'result' && (
          <motion.div 
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card text-center py-12"
          >
            <div className="w-24 h-24 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-12 h-12 text-accent" />
            </div>
            <h2 className="text-4xl font-black text-primary mb-2">{t.wellDone}</h2>
            <p className="text-xl text-slate-500 mb-8">{t.score} {Math.round((score / lesson.exercises.length) * 100)}%</p>
            
            <button 
              onClick={() => onComplete(Math.round((score / lesson.exercises.length) * 100), lesson.title)}
              className="btn-primary px-12 py-4 text-xl"
            >
              {t.finishLesson}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MultiPlayerRoom = ({ user, onBack, lang }: { user: User, onBack: () => void, lang: Language }) => {
  const t = translations[lang];
  const [roomId] = useState('lesson-room-1');
  const [participants, setParticipants] = useState<{id: string, name: string}[]>([]);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}`);
    socketRef.current = socket;

    socket.onopen = () => {
      socket.send(JSON.stringify({
        type: 'join',
        roomId,
        userId: user.id,
        userName: user.name
      }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'user_joined') {
        setParticipants(prev => {
          if (prev.find(p => p.id === data.userId)) return prev;
          return [...prev, { id: data.userId, name: data.userName }];
        });
      }
    };

    return () => socket.close();
  }, [user, roomId]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <button onClick={onBack} className="mb-6 flex items-center gap-2 text-slate-500 hover:text-primary transition-colors">
        {lang === 'ar' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        <span>{t.backToHome}</span>
      </button>

      <div className="card mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Users className="w-8 h-8 text-secondary" />
          <h2 className="text-3xl font-black text-secondary">{t.groupRoom}</h2>
        </div>
        
        <div className="bg-slate-50 p-6 rounded-2xl mb-8">
          <h3 className="font-bold mb-4">{t.participants}</h3>
          <div className="flex flex-wrap gap-3">
            <div className="bg-white px-4 py-2 rounded-xl border border-secondary text-secondary font-bold flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              {user.name} ({t.you})
            </div>
            {participants.map((p, i) => (
              <div key={i} className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold">
                {p.name}
              </div>
            ))}
          </div>
        </div>

        <div className="text-center py-20 border-4 border-dashed border-slate-100 rounded-3xl">
          <p className="text-slate-400 text-lg">{t.waitTeacher}</p>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'dashboard' | 'lesson' | 'multiplayer'>('dashboard');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<Language>('ar');

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const userId = localStorage.getItem('edu_user_id');
    if (userId) {
      fetch(`/api/user/${userId}`)
        .then(res => res.json())
        .then(data => {
          if (!data.error) setUser(data);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleOnboarding = (newUser: User) => {
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.setItem('edu_user_id', '');
    setUser(null);
  };

  const handleLessonComplete = async (score: number, title: string) => {
    if (!user || !selectedSubject) return;
    
    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user.id,
        subject: selectedSubject,
        lesson_title: title,
        score
      })
    });

    // Refresh user data
    const res = await fetch(`/api/user/${user.id}`);
    const updatedUser = await res.json();
    setUser(updatedUser);
    setView('dashboard');
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-soft pb-20 relative">
      <FloatingShapes />
      
      <AnimatePresence mode="wait">
        {!user ? (
          <Onboarding onComplete={handleOnboarding} lang={lang} setLang={setLang} />
        ) : (
          <>
            {view === 'dashboard' && (
              <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Dashboard 
                  user={user} 
                  lang={lang}
                  setLang={setLang}
                  onSelectSubject={(s) => {
                    if (s === 'games') {
                      setView('multiplayer');
                    } else {
                      setSelectedSubject(s);
                      setView('lesson');
                    }
                  }} 
                  onLogout={handleLogout}
                />
              </motion.div>
            )}

            {view === 'lesson' && selectedSubject && (
              <motion.div key="lesson" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <LessonView 
                  user={user} 
                  subject={selectedSubject} 
                  lang={lang}
                  onBack={() => setView('dashboard')}
                  onComplete={handleLessonComplete}
                />
              </motion.div>
            )}

            {view === 'multiplayer' && (
              <motion.div key="multiplayer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <MultiPlayerRoom user={user} lang={lang} onBack={() => setView('dashboard')} />
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>

      <footer className="fixed bottom-0 left-0 right-0 p-4 text-center text-slate-400 text-sm bg-white/80 backdrop-blur-md z-50 border-t-2 border-slate-50 font-bold">
        {translations[lang].preparedBy}
      </footer>
    </div>
  );
}
