'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, Dumbbell, Calendar, User, Film, Play, Check, ChevronUp, ChevronDown, LayoutTemplate, Save } from 'lucide-react';
import { toDateInputValue } from '@/lib/dateUtils';
import VideoPickerModal from '@/components/modals/VideoPickerModal';
import { VIDEO_CATEGORIES, ScreenPalVideo } from '@/lib/screenpal';

interface CreateWorkoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  workout?: any; // If provided, we're editing a client plan; otherwise, creating
  mode?: 'plan' | 'template'; // 'template' builds a reusable template (no client/dates/week)
  template?: any; // If provided (in template mode), we're editing that template
}

interface Exercise {
  _id: number;
  name: string;
  description: string;
  sets: string;
  reps: string;
  duration: string;
  restTime: string;
  videoUrl: string;
  day: string;
  exerciseType: string;
  supersetGroup: string;
}

export default function CreateWorkoutModal({ isOpen, onClose, onSuccess, workout, mode = 'plan', template }: CreateWorkoutModalProps) {
  const isTemplateMode = mode === 'template';
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState('');
  const [weekNumber, setWeekNumber] = useState('1');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  // How many weeks the plan runs: sets the end date from the start date (the end date can still be edited).
  const [weeks, setWeeks] = useState('1');
  const endFor = (start: string, w: string) => {
    const n = Math.max(1, parseInt(w) || 1);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) return '';
    const d = new Date(`${start}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n * 7 - 1);
    return d.toISOString().slice(0, 10);
  };
  const weeksBetween = (start: string, end: string) => {
    const days = (new Date(`${end}T00:00:00Z`).getTime() - new Date(`${start}T00:00:00Z`).getTime()) / 864e5 + 1;
    return String(Math.max(1, Math.round(days / 7) || 1));
  };
  const changeStart = (v: string) => { setStartDate(v); const e = endFor(v, weeks); if (e) setEndDate(e); };
  const changeWeeks = (v: string) => { setWeeks(v); const e = endFor(startDate, v); if (e) setEndDate(e); };
  const [notes, setNotes] = useState('');
  // Template mode: share toggle. Plan mode: "Load from template" + "Save as template".
  const [isShared, setIsShared] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);
  const [saveTemplateName, setSaveTemplateName] = useState('');
  const [saveTemplateShared, setSaveTemplateShared] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [templateMsg, setTemplateMsg] = useState('');
  const exerciseIdCounter = useRef(1);
  const [exercises, setExercises] = useState<Exercise[]>([
    { _id: 0, name: '', description: '', sets: '', reps: '', duration: '', restTime: '', videoUrl: '', day: 'Monday', exerciseType: 'normal', supersetGroup: '' }
  ]);
  const [clients, setClients] = useState<any[]>([]);
  const [clientsLoading, setClientsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [videoPickerIndex, setVideoPickerIndex] = useState<number | null>(null);

  // Flatten all videos from library for auto-matching
  const allLibraryVideos = useMemo(() => {
    const videos: { title: string; embedUrl: string }[] = [];
    const collectVideos = (cats: typeof VIDEO_CATEGORIES) => {
      for (const cat of cats) {
        videos.push(...cat.videos);
        if (cat.subCategories) collectVideos(cat.subCategories);
      }
    };
    collectVideos(VIDEO_CATEGORIES);
    return videos;
  }, []);

  // Find matching videos for a given exercise name (returns multiple)
  const findMatchingVideos = (name: string) => {
    if (!name || name.trim().length < 3) return [];
    const lower = name.trim().toLowerCase();
    const words = lower.split(/\s+/).filter(w => w.length >= 2);

    return allLibraryVideos
      .map(v => {
        const titleLower = v.title.toLowerCase();
        // Score: exact match = 100, contains full name = 50, contains name = 30, word matches
        let score = 0;
        if (titleLower === lower) score = 100;
        else if (titleLower.includes(lower)) score = 50;
        else if (lower.includes(titleLower)) score = 30;
        else {
          // Count how many words from the exercise name appear in the video title
          const matchedWords = words.filter(w => titleLower.includes(w));
          score = matchedWords.length * 10;
        }
        return { ...v, score };
      })
      .filter(v => v.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Auto-increment week number when client is selected (only for new workouts)
  useEffect(() => {
    if (!clientId || workout) return;
    const fetchNextNumber = async () => {
      try {
        const token = localStorage.getItem('token');


        // Next week = this client's highest week + 1 (1:1 clients too: the trainer sets the weeks)
        const res = await fetch('/api/workouts', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const clientWorkouts = (data.workouts || []).filter((w: any) => w.clientId === parseInt(clientId));
          if (clientWorkouts.length > 0) {
            const maxWeek = Math.max(...clientWorkouts.map((w: any) => w.weekNumber || 0));
            setWeekNumber((maxWeek + 1).toString());
          } else {
            setWeekNumber('1');
          }
        }
      } catch {
        // silent - keep default
      }
    };
    fetchNextNumber();
  }, [clientId, workout, clients]);

  // Map an exercises array (from a workout or a template) into editable form rows.
  const mapExercisesToState = (list: any[]) => {
    const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const sorted = [...list].sort((a: any, b: any) => {
      const dayDiff = dayOrder.indexOf(a.day || 'Monday') - dayOrder.indexOf(b.day || 'Monday');
      return dayDiff !== 0 ? dayDiff : (a.order || 0) - (b.order || 0);
    });
    return sorted.map((ex: any) => ({
      _id: exerciseIdCounter.current++,
      name: ex.name || '',
      description: ex.description || '',
      sets: ex.sets?.toString() || '',
      reps: ex.reps || '',
      duration: ex.duration?.toString() || '',
      restTime: ex.restTime?.toString() || '',
      videoUrl: ex.videoUrl || '',
      day: ex.day || 'Monday',
      exerciseType: ex.exerciseType || 'normal',
      supersetGroup: ex.supersetGroup?.toString() || '',
    }));
  };

  const blankExercise = () => ({ _id: exerciseIdCounter.current++, name: '', description: '', sets: '', reps: '', duration: '', restTime: '', videoUrl: '', day: 'Monday', exerciseType: 'normal', supersetGroup: '' });

  // Fetch the templates available for the "Load from template" picker (plan mode).
  const fetchTemplates = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/workout-templates', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTemplates(data.templates || []);
      }
    } catch {
      // silent — picker just stays empty
    }
  };

  // Populate the exercise rows (and optionally meta) from a chosen template.
  const applyTemplate = (tpl: any) => {
    if (!tpl) return;
    if (!title.trim()) setTitle(tpl.name || '');
    if (!description.trim()) setDescription(tpl.description || '');
    if (!notes.trim()) setNotes(tpl.notes || '');
    setExercises(tpl.exercises && tpl.exercises.length > 0 ? mapExercisesToState(tpl.exercises) : [blankExercise()]);
  };

  // Template-mode open: populate from the template being edited, or reset for a new one.
  useEffect(() => {
    if (!isOpen || !isTemplateMode) return;
    setTemplateMsg('');
    setShowSaveTemplate(false);
    if (template) {
      setTitle(template.name || '');
      setDescription(template.description || '');
      setNotes(template.notes || '');
      setIsShared(!!template.isShared);
      exerciseIdCounter.current = 1;
      setExercises(template.exercises && template.exercises.length > 0 ? mapExercisesToState(template.exercises) : [blankExercise()]);
    } else {
      setTitle('');
      setDescription('');
      setNotes('');
      setIsShared(false);
      exerciseIdCounter.current = 1;
      setExercises([blankExercise()]);
    }
  }, [isOpen, isTemplateMode, template]);

  useEffect(() => {
    if (isOpen && !isTemplateMode) {
      fetchClients();
      fetchTemplates();
      setSelectedTemplateId('');
      setShowSaveTemplate(false);
      setTemplateMsg('');

      if (workout) {
        // Populate form with existing workout data
        setTitle(workout.title || '');
        setDescription(workout.description || '');
        setClientId(workout.clientId?.toString() || '');
        setWeekNumber(workout.weekNumber?.toString() || '1');
        setStartDate(toDateInputValue(workout.startDate));
        setEndDate(toDateInputValue(workout.endDate));
        setWeeks(weeksBetween(toDateInputValue(workout.startDate), toDateInputValue(workout.endDate)));
        setNotes(workout.notes || '');

        if (workout.exercises && workout.exercises.length > 0) {
          const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
          const sorted = [...workout.exercises].sort((a: any, b: any) => {
            const dayDiff = dayOrder.indexOf(a.day || 'Monday') - dayOrder.indexOf(b.day || 'Monday');
            return dayDiff !== 0 ? dayDiff : (a.order || 0) - (b.order || 0);
          });
          setExercises(sorted.map((ex: any) => ({
            _id: exerciseIdCounter.current++,
            name: ex.name || '',
            description: ex.description || '',
            sets: ex.sets?.toString() || '',
            reps: ex.reps || '',
            duration: ex.duration?.toString() || '',
            restTime: ex.restTime?.toString() || '',
            videoUrl: ex.videoUrl || '',
            day: ex.day || 'Monday',
            exerciseType: ex.exerciseType || 'normal',
            supersetGroup: ex.supersetGroup?.toString() || '',
          })));
        }
      } else {
        // Reset form and auto-set dates for current week
        setTitle('');
        setDescription('');
        setClientId('');
        setWeekNumber('1');
        setNotes('');
        exerciseIdCounter.current = 1;
        setExercises([{ _id: 0, name: '', description: '', sets: '', reps: '', duration: '', restTime: '', videoUrl: '', day: 'Monday', exerciseType: 'normal', supersetGroup: '' }]);

        const today = new Date();
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay() + 1); // Monday
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6); // Sunday

        setStartDate(weekStart.toISOString().split('T')[0]);
        setEndDate(weekEnd.toISOString().split('T')[0]);
        setWeeks('1');
      }
    }
  }, [isOpen, workout, isTemplateMode]);

  const fetchClients = async () => {
    setClientsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/clients', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setClients(data.clients || []);
      } else {
        console.error('Failed to fetch clients');
        setClients([]);
      }
    } catch (err) {
      console.error('Error fetching clients:', err);
      setClients([]);
    } finally {
      setClientsLoading(false);
    }
  };

  const addExercise = () => {
    setExercises([
      ...exercises,
      { _id: exerciseIdCounter.current++, name: '', description: '', sets: '', reps: '', duration: '', restTime: '', videoUrl: '', day: 'Monday', exerciseType: 'normal', supersetGroup: '' }
    ]);
  };

  const removeExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const moveExercise = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= exercises.length) return;
    const updated = [...exercises];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setExercises(updated);
  };

  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopHoldMove = useCallback(() => {
    if (holdTimerRef.current) { clearTimeout(holdTimerRef.current); holdTimerRef.current = null; }
    if (holdIntervalRef.current) { clearInterval(holdIntervalRef.current); holdIntervalRef.current = null; }
  }, []);
  const startHoldMove = useCallback((index: number, direction: 'up' | 'down') => {
    stopHoldMove();
    let currentIndex = index;
    holdTimerRef.current = setTimeout(() => {
      holdIntervalRef.current = setInterval(() => {
        setExercises(prev => {
          const newIdx = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
          if (newIdx < 0 || newIdx >= prev.length) { stopHoldMove(); return prev; }
          const updated = [...prev];
          [updated[currentIndex], updated[newIdx]] = [updated[newIdx], updated[currentIndex]];
          currentIndex = newIdx;
          return updated;
        });
      }, 150);
    }, 300);
  }, [stopHoldMove]);
  useEffect(() => () => stopHoldMove(), [stopHoldMove]);

  const updateExercise = (index: number, field: Exclude<keyof Exercise, '_id'>, value: string) => {
    const updated = [...exercises];
    updated[index][field] = value;
    setExercises(updated);
  };

  const cleanExercises = () => exercises.filter(ex => ex.name.trim() !== '').map(({ _id, ...rest }) => rest);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      // Template mode: save to the workout-templates API (no client / dates / week).
      if (isTemplateMode) {
        const method = template ? 'PUT' : 'POST';
        const body: any = {
          name: title,
          description,
          notes,
          isShared,
          exercises: cleanExercises(),
        };
        if (template) body.id = template.id;

        const res = await fetch('/api/workout-templates', {
          method,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || `Failed to ${template ? 'update' : 'create'} template`);
          setLoading(false);
          return;
        }
        onSuccess();
        onClose();
        return;
      }

      const method = workout ? 'PUT' : 'POST';
      const body: any = {
        title,
        description,
        weekNumber: parseInt(weekNumber),
        startDate,
        endDate,
        notes,
        exercises: cleanExercises(),
      };

      if (workout) {
        body.id = workout.id;
      } else {
        body.clientId = parseInt(clientId);
      }

      const res = await fetch('/api/workouts', {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || `Failed to ${workout ? 'update' : 'create'} workout plan`);
        setLoading(false);
        return;
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Plan mode: save the exercises currently in the form as a reusable template.
  const handleSaveAsTemplate = async () => {
    const name = saveTemplateName.trim() || title.trim();
    if (!name) {
      setTemplateMsg('Enter a template name first.');
      return;
    }
    setSavingTemplate(true);
    setTemplateMsg('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/workout-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name,
          description,
          notes,
          isShared: saveTemplateShared,
          exercises: cleanExercises(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTemplateMsg(data.error || 'Failed to save template');
      } else {
        setTemplateMsg('Saved as template');
        setShowSaveTemplate(false);
        setSaveTemplateName('');
        setSaveTemplateShared(false);
        fetchTemplates();
      }
    } catch {
      setTemplateMsg('Network error saving template');
    } finally {
      setSavingTemplate(false);
    }
  };

  return (
    <>
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50"
            onClick={onClose}
          />
          <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-gradient-to-br from-brand-navy-light to-brand-navy-dark border border-brand-navy-light/30 rounded-2xl p-8 relative max-w-4xl w-full my-8 mt-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  {isTemplateMode ? <LayoutTemplate className="w-6 h-6 text-purple-400" /> : <Dumbbell className="w-6 h-6 text-purple-400" />}
                </div>
                <h2 className="text-3xl font-bold text-white">
                  {isTemplateMode
                    ? (template ? 'Edit Workout Template' : 'Create Workout Template')
                    : (workout ? 'Edit Workout Plan' : 'Create Workout Plan')}
                </h2>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Load from Template (plan mode only) */}
                {!isTemplateMode && templates.length > 0 && (
                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                    <label className="flex items-center gap-2 text-purple-200 text-sm font-medium mb-2">
                      <LayoutTemplate size={16} /> Start from a template (optional)
                    </label>
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => {
                        setSelectedTemplateId(e.target.value);
                        const tpl = templates.find((t) => t.id.toString() === e.target.value);
                        if (tpl) applyTemplate(tpl);
                      }}
                      className="w-full bg-brand-navy/50 border border-purple-500/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-400"
                    >
                      <option value="">Choose a template to load its exercises…</option>
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}{t.isShared ? ' (shared)' : ''} · {t.exercises?.length || 0} exercises
                        </option>
                      ))}
                    </select>
                    <p className="text-gray-400 text-xs mt-1.5">Loads exercises into the form. Client, week and dates stay as you set them.</p>
                  </div>
                )}

                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      {isTemplateMode ? 'Template Name *' : 'Workout Title *'}
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                      placeholder={isTemplateMode ? 'e.g., Push/Pull/Legs - Intermediate' : 'e.g., Week 1 - Strength Training'}
                      required
                    />
                  </div>

                  {!isTemplateMode && (
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      Select Client *
                    </label>
                    <select
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue disabled:opacity-50"
                      required
                      disabled={!!workout || clientsLoading}
                    >
                      <option value="">
                        {clientsLoading ? 'Loading clients...' : 'Choose a client'}
                      </option>
                      {!clientsLoading && clients.length > 0 && clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.name || client.email}
                        </option>
                      ))}
                      {!clientsLoading && clients.length === 0 && (
                        <option value="" disabled>No clients available</option>
                      )}
                    </select>
                    {workout && (
                      <p className="text-gray-500 text-xs mt-1">Client cannot be changed when editing</p>
                    )}
                    {!workout && clientsLoading && (
                      <p className="text-gray-400 text-xs mt-1">Loading your clients...</p>
                    )}
                    {!workout && !clientsLoading && clients.length === 0 && (
                      <p className="text-orange-400 text-xs mt-1">No clients found. Please add clients first.</p>
                    )}
                  </div>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                    rows={3}
                    placeholder={isTemplateMode ? 'Brief overview of this template...' : 'Brief overview of the workout plan...'}
                  />
                </div>

                {isTemplateMode ? (
                  <label className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-lg px-4 py-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isShared}
                      onChange={(e) => setIsShared(e.target.checked)}
                      className="w-4 h-4 accent-purple-500"
                    />
                    <span className="text-sm text-gray-200">
                      Share with the whole team
                      <span className="block text-xs text-gray-400">Other coaches and trainers can load this template. Only you can edit or delete it.</span>
                    </span>
                  </label>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      Week Number *
                    </label>
                    <input
                      type="number"
                      value={weekNumber}
                      onChange={(e) => setWeekNumber(e.target.value)}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                      min="1"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      Number of Weeks *
                    </label>
                    <input
                      type="number"
                      value={weeks}
                      onChange={(e) => changeWeeks(e.target.value)}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                      min="1"
                      max="52"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => changeStart(e.target.value)}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      End Date *
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                      required
                    />
                  </div>
                </div>
                )}

                {/* Exercises */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">Exercises</h3>
                    <button
                      type="button"
                      onClick={addExercise}
                      className="flex items-center gap-2 bg-purple-500/20 text-purple-400 px-4 py-2 rounded-lg hover:bg-purple-500/30 transition-all"
                    >
                      <Plus size={18} />
                      Add Exercise
                    </button>
                  </div>

                  <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    {exercises.map((exercise, index) => (
                      <div
                        key={exercise._id}
                        className="bg-white/5 border border-white/10 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-purple-400 font-semibold">Exercise {index + 1}</span>
                            {exercise.exerciseType === 'superset' && (
                              <span className="px-2 py-0.5 bg-orange-500/20 text-orange-300 rounded text-xs font-medium">Superset</span>
                            )}
                            {exercise.exerciseType === 'dropset' && (
                              <span className="px-2 py-0.5 bg-red-500/20 text-red-300 rounded text-xs font-medium">Drop Set</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            {exercises.length > 1 && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => moveExercise(index, 'up')}
                                  onMouseDown={() => startHoldMove(index, 'up')}
                                  onMouseUp={stopHoldMove}
                                  onMouseLeave={stopHoldMove}
                                  onTouchStart={() => startHoldMove(index, 'up')}
                                  onTouchEnd={stopHoldMove}
                                  disabled={index === 0}
                                  className="text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors p-1"
                                  title="Hold to move up"
                                >
                                  <ChevronUp size={18} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveExercise(index, 'down')}
                                  onMouseDown={() => startHoldMove(index, 'down')}
                                  onMouseUp={stopHoldMove}
                                  onMouseLeave={stopHoldMove}
                                  onTouchStart={() => startHoldMove(index, 'down')}
                                  onTouchEnd={stopHoldMove}
                                  disabled={index === exercises.length - 1}
                                  className="text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors p-1"
                                  title="Hold to move down"
                                >
                                  <ChevronDown size={18} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeExercise(index)}
                                  className="text-red-400 hover:text-red-300 transition-colors p-1"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Exercise Type */}
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-gray-400 text-xs">Type:</span>
                          {['normal', 'superset', 'dropset'].map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => {
                                const updated = [...exercises];
                                updated[index].exerciseType = type;
                                if (type !== 'superset') updated[index].supersetGroup = '';
                                setExercises(updated);
                              }}
                              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                                exercise.exerciseType === type
                                  ? type === 'superset' ? 'bg-orange-500/30 text-orange-300 border border-orange-500/50'
                                  : type === 'dropset' ? 'bg-red-500/30 text-red-300 border border-red-500/50'
                                  : 'bg-purple-500/30 text-purple-300 border border-purple-500/50'
                                  : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                              }`}
                            >
                              {type === 'normal' ? 'Normal' : type === 'superset' ? 'Superset' : 'Drop Set'}
                            </button>
                          ))}
                          {exercise.exerciseType === 'superset' && (
                            <input
                              type="number"
                              value={exercise.supersetGroup}
                              onChange={(e) => updateExercise(index, 'supersetGroup', e.target.value)}
                              className="w-20 bg-brand-navy/50 border border-orange-500/30 rounded px-2 py-1 text-white text-xs focus:outline-none focus:border-orange-500"
                              placeholder="Group #"
                              min="1"
                            />
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <input
                              type="text"
                              value={exercise.name}
                              onChange={(e) => updateExercise(index, 'name', e.target.value)}
                              className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                              placeholder="Exercise name *"
                              required
                            />
                            {/* Auto-suggestions dropdown when exercise name matches videos */}
                            {exercise.name.trim().length >= 3 && !exercise.videoUrl && (() => {
                              const matches = findMatchingVideos(exercise.name);
                              if (matches.length === 0) return null;
                              return (
                                <div className="mt-1.5 border border-green-500/30 rounded-lg overflow-hidden bg-brand-navy/80">
                                  <div className="px-2.5 py-1.5 bg-green-500/10 border-b border-green-500/20">
                                    <span className="text-green-300 text-xs font-medium">{matches.length} video{matches.length > 1 ? 's' : ''} found</span>
                                  </div>
                                  <div className="max-h-36 overflow-y-auto">
                                    {matches.map((match) => (
                                      <button
                                        key={match.embedUrl}
                                        type="button"
                                        onClick={() => updateExercise(index, 'videoUrl', match.embedUrl)}
                                        className="flex items-center gap-2 w-full px-2.5 py-2 text-left hover:bg-green-500/15 transition-all group border-b border-white/5 last:border-b-0"
                                      >
                                        <Play className="w-3.5 h-3.5 text-green-400 flex-shrink-0" fill="currentColor" />
                                        <span className="text-gray-200 text-xs truncate flex-1">{match.title}</span>
                                        <span className="text-green-400 text-[11px] font-medium flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">Attach</span>
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              );
                            })()}
                            {exercise.videoUrl && (() => {
                              const match = allLibraryVideos.find(v => v.embedUrl === exercise.videoUrl);
                              if (!match) return null;
                              return (
                                <div className="mt-1.5 flex items-center gap-2 px-2.5 py-1.5 bg-brand-blue/10 border border-brand-blue/20 rounded-lg">
                                  <Check className="w-3.5 h-3.5 text-brand-blue flex-shrink-0" />
                                  <span className="text-brand-blue text-xs truncate">{match.title}</span>
                                </div>
                              );
                            })()}
                          </div>

                          <select
                            value={exercise.day}
                            onChange={(e) => updateExercise(index, 'day', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                          >
                            {days.map((day) => (
                              <option key={day} value={day}>{day}</option>
                            ))}
                          </select>

                          <input
                            type="number"
                            value={exercise.sets}
                            onChange={(e) => updateExercise(index, 'sets', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                            placeholder="Sets (e.g., 3)"
                          />

                          <input
                            type="text"
                            value={exercise.reps}
                            onChange={(e) => updateExercise(index, 'reps', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                            placeholder="Reps (e.g., 10-12)"
                          />

                          <input
                            type="number"
                            value={exercise.duration}
                            onChange={(e) => updateExercise(index, 'duration', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                            placeholder="Duration (min) e.g. planks"
                          />

                          <input
                            type="number"
                            value={exercise.restTime}
                            onChange={(e) => updateExercise(index, 'restTime', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                            placeholder="Rest time (seconds)"
                          />

                          <div className="md:col-span-2 flex gap-2">
                            <input
                              type="url"
                              value={exercise.videoUrl}
                              onChange={(e) => updateExercise(index, 'videoUrl', e.target.value)}
                              className="flex-1 bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                              placeholder="Video URL (optional)"
                            />
                            <button
                              type="button"
                              onClick={() => setVideoPickerIndex(index)}
                              className="flex items-center gap-1.5 bg-brand-blue/20 text-brand-blue px-3 py-2 rounded-lg hover:bg-brand-blue/30 transition-all text-sm font-medium whitespace-nowrap border border-brand-blue/30"
                            >
                              <Film size={16} />
                              Browse
                            </button>
                          </div>

                          <textarea
                            value={exercise.description}
                            onChange={(e) => updateExercise(index, 'description', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue md:col-span-2"
                            rows={2}
                            placeholder="Exercise description/instructions"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Notes
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                    rows={2}
                    placeholder="Additional notes for the client..."
                  />
                </div>

                {/* Save as Template (plan mode only) */}
                {!isTemplateMode && (
                  <div className="border-t border-white/10 pt-4">
                    {!showSaveTemplate ? (
                      <button
                        type="button"
                        onClick={() => { setShowSaveTemplate(true); setSaveTemplateName(title); setTemplateMsg(''); }}
                        className="flex items-center gap-2 text-purple-300 hover:text-purple-200 text-sm font-medium transition-colors"
                      >
                        <Save size={16} /> Save these exercises as a reusable template
                      </button>
                    ) : (
                      <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4 space-y-3">
                        <label className="block text-purple-200 text-sm font-medium">Save as template</label>
                        <input
                          type="text"
                          value={saveTemplateName}
                          onChange={(e) => setSaveTemplateName(e.target.value)}
                          className="w-full bg-brand-navy/50 border border-purple-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-400"
                          placeholder="Template name"
                        />
                        <label className="flex items-center gap-2 text-sm text-gray-200 cursor-pointer">
                          <input type="checkbox" checked={saveTemplateShared} onChange={(e) => setSaveTemplateShared(e.target.checked)} className="w-4 h-4 accent-purple-500" />
                          Share with the whole team
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleSaveAsTemplate}
                            disabled={savingTemplate}
                            className="bg-purple-500/30 text-purple-100 px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-500/40 transition-all disabled:opacity-50"
                          >
                            {savingTemplate ? 'Saving…' : 'Save template'}
                          </button>
                          <button
                            type="button"
                            onClick={() => { setShowSaveTemplate(false); setTemplateMsg(''); }}
                            className="bg-white/5 text-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-white/10 transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                    {templateMsg && <p className="text-xs mt-2 text-purple-300 inline-flex items-center gap-1">{templateMsg === 'Saved as template' && <Check className="w-3.5 h-3.5" aria-hidden />}{templateMsg}</p>}
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 bg-white/5 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50"
                  >
                    {loading
                      ? (isTemplateMode ? (template ? 'Updating…' : 'Saving…') : (workout ? 'Updating...' : 'Creating...'))
                      : (isTemplateMode ? (template ? 'Update Template' : 'Save Template') : (workout ? 'Update Workout Plan' : 'Create Workout Plan'))}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>

    {/* Video Picker Modal */}
    <VideoPickerModal
      isOpen={videoPickerIndex !== null}
      onClose={() => setVideoPickerIndex(null)}
      onSelect={(videoUrl) => {
        if (videoPickerIndex !== null) {
          updateExercise(videoPickerIndex, 'videoUrl', videoUrl);
        }
      }}
      currentVideoUrl={videoPickerIndex !== null ? exercises[videoPickerIndex]?.videoUrl : undefined}
      exerciseName={videoPickerIndex !== null ? exercises[videoPickerIndex]?.name : undefined}
    />
    </>
  );
}
