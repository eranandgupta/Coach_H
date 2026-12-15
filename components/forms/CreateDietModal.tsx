'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ingredientTotals } from '@/lib/ingredientMacros';
import IngredientBreakdown from '@/components/forms/IngredientBreakdown';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, UtensilsCrossed, ChevronUp, ChevronDown, LayoutTemplate, Save, Check } from 'lucide-react';
import { toDateInputValue } from '@/lib/dateUtils';

interface CreateDietModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  diet?: any; // If provided, we're editing a client plan; otherwise, creating
  mode?: 'plan' | 'template'; // 'template' builds a reusable template (no client/dates/week)
  template?: any; // If provided (in template mode), we're editing that template
}

interface Meal {
  _id: number;
  name: string;
  description: string;
  mealType: string;
  calories: string;
  protein: string;
  carbs: string;
  fats: string;
  ingredients: string;
  instructions: string;
  alternatives: string;
  day: string;
  time: string;
}

export default function CreateDietModal({ isOpen, onClose, onSuccess, diet, mode = 'plan', template }: CreateDietModalProps) {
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
  const [targetCalories, setTargetCalories] = useState('');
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
  const mealIdCounter = useRef(1);
  const [meals, setMeals] = useState<Meal[]>([
    { _id: 0, name: '', description: '', mealType: 'Breakfast', calories: '', protein: '', carbs: '', fats: '', ingredients: '', instructions: '', alternatives: '', day: 'Monday', time: '' }
  ]);
  const [clients, setClients] = useState<any[]>([]);
  const [clientsLoading, setClientsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealTypes = ['Breakfast', 'Mid-Morning Snack', 'Lunch', 'Evening Snack', 'Dinner', 'Post-Dinner'];

  // Auto-increment week number when client is selected (only for new diets)
  useEffect(() => {
    if (!clientId || diet) return;
    const fetchNextNumber = async () => {
      try {
        const token = localStorage.getItem('token');


        // Next week = this client's highest week + 1 (1:1 clients too: the trainer sets the weeks)
        const res = await fetch('/api/diets', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const clientDiets = (data.diets || []).filter((d: any) => d.clientId === parseInt(clientId));
          if (clientDiets.length > 0) {
            const maxWeek = Math.max(...clientDiets.map((d: any) => d.weekNumber || 0));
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
  }, [clientId, diet, clients]);

  // Map a meals array (from a diet or a template) into editable form rows.
  const mapMealsToState = (list: any[]) => {
    const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const mealTypeOrder = ['Breakfast', 'Mid-Morning Snack', 'Lunch', 'Evening Snack', 'Dinner', 'Post-Dinner'];
    const sorted = [...list].sort((a: any, b: any) => {
      const dayDiff = dayOrder.indexOf(a.day || 'Monday') - dayOrder.indexOf(b.day || 'Monday');
      if (dayDiff !== 0) return dayDiff;
      return mealTypeOrder.indexOf(a.mealType || 'Breakfast') - mealTypeOrder.indexOf(b.mealType || 'Breakfast');
    });
    return sorted.map((meal: any) => ({
      _id: mealIdCounter.current++,
      name: meal.name || '',
      description: meal.description || '',
      mealType: meal.mealType || 'Breakfast',
      calories: meal.calories?.toString() || '',
      protein: meal.protein?.toString() || '',
      carbs: meal.carbs?.toString() || '',
      fats: meal.fats?.toString() || '',
      ingredients: meal.ingredients || '',
      instructions: meal.instructions || '',
      alternatives: meal.alternatives || '',
      day: meal.day || 'Monday',
      time: meal.time || '',
    }));
  };

  const blankMeal = () => ({ _id: mealIdCounter.current++, name: '', description: '', mealType: 'Breakfast', calories: '', protein: '', carbs: '', fats: '', ingredients: '', instructions: '', alternatives: '', day: 'Monday', time: '' });

  // Fetch the templates available for the "Load from template" picker (plan mode).
  const fetchTemplates = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/diet-templates', {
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

  // Populate the meal rows (and optionally meta) from a chosen template.
  const applyTemplate = (tpl: any) => {
    if (!tpl) return;
    if (!title.trim()) setTitle(tpl.name || '');
    if (!description.trim()) setDescription(tpl.description || '');
    if (!notes.trim()) setNotes(tpl.notes || '');
    if (!targetCalories.trim() && tpl.targetCalories) setTargetCalories(tpl.targetCalories.toString());
    setMeals(tpl.meals && tpl.meals.length > 0 ? mapMealsToState(tpl.meals) : [blankMeal()]);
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
      setTargetCalories(template.targetCalories?.toString() || '');
      setIsShared(!!template.isShared);
      mealIdCounter.current = 1;
      setMeals(template.meals && template.meals.length > 0 ? mapMealsToState(template.meals) : [blankMeal()]);
    } else {
      setTitle('');
      setDescription('');
      setNotes('');
      setTargetCalories('');
      setIsShared(false);
      mealIdCounter.current = 1;
      setMeals([blankMeal()]);
    }
  }, [isOpen, isTemplateMode, template]);

  useEffect(() => {
    if (isOpen && !isTemplateMode) {
      fetchClients();
      fetchTemplates();
      setSelectedTemplateId('');
      setShowSaveTemplate(false);
      setTemplateMsg('');

      if (diet) {
        // Populate form with existing diet data
        setTitle(diet.title || '');
        setDescription(diet.description || '');
        setClientId(diet.clientId?.toString() || '');
        setWeekNumber(diet.weekNumber?.toString() || '1');
        setStartDate(toDateInputValue(diet.startDate));
        setEndDate(toDateInputValue(diet.endDate));
        setWeeks(weeksBetween(toDateInputValue(diet.startDate), toDateInputValue(diet.endDate)));
        setTargetCalories(diet.targetCalories?.toString() || '');
        setNotes(diet.notes || '');

        if (diet.meals && diet.meals.length > 0) {
          const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
          const mealTypeOrder = ['Breakfast', 'Mid-Morning Snack', 'Lunch', 'Evening Snack', 'Dinner', 'Post-Dinner'];
          const sorted = [...diet.meals].sort((a: any, b: any) => {
            const dayDiff = dayOrder.indexOf(a.day || 'Monday') - dayOrder.indexOf(b.day || 'Monday');
            if (dayDiff !== 0) return dayDiff;
            return mealTypeOrder.indexOf(a.mealType || 'Breakfast') - mealTypeOrder.indexOf(b.mealType || 'Breakfast');
          });
          setMeals(sorted.map((meal: any) => ({
            _id: mealIdCounter.current++,
            name: meal.name || '',
            description: meal.description || '',
            mealType: meal.mealType || 'Breakfast',
            calories: meal.calories?.toString() || '',
            protein: meal.protein?.toString() || '',
            carbs: meal.carbs?.toString() || '',
            fats: meal.fats?.toString() || '',
            ingredients: meal.ingredients || '',
            instructions: meal.instructions || '',
            alternatives: meal.alternatives || '',
            day: meal.day || 'Monday',
            time: meal.time || '',
          })));
        }
      } else {
        // Reset form and auto-set dates for current week
        setTitle('');
        setDescription('');
        setClientId('');
        setWeekNumber('1');
        setTargetCalories('');
        setNotes('');
        mealIdCounter.current = 1;
        setMeals([{ _id: 0, name: '', description: '', mealType: 'Breakfast', calories: '', protein: '', carbs: '', fats: '', ingredients: '', instructions: '', alternatives: '', day: 'Monday', time: '' }]);

        const today = new Date();
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay() + 1);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);

        setStartDate(weekStart.toISOString().split('T')[0]);
        setEndDate(weekEnd.toISOString().split('T')[0]);
        setWeeks('1');
      }
    }
  }, [isOpen, diet, isTemplateMode]);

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

  const addMeal = () => {
    setMeals([
      ...meals,
      { _id: mealIdCounter.current++, name: '', description: '', mealType: 'Breakfast', calories: '', protein: '', carbs: '', fats: '', ingredients: '', instructions: '', alternatives: '', day: 'Monday', time: '' }
    ]);
  };

  const removeMeal = (index: number) => {
    setMeals(meals.filter((_, i) => i !== index));
  };

  const moveMeal = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= meals.length) return;
    const updated = [...meals];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setMeals(updated);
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
        setMeals(prev => {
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

  const updateMeal = (index: number, field: Exclude<keyof Meal, '_id'>, value: string) => {
    const updated = [...meals];
    updated[index][field] = value;
    setMeals(updated);
  };

  // Ingredients drive the meal's calories and macros: each recognised food + amount is looked up
  // in the food database (the same one as the Calorie Calculator) and the totals fill the fields.
  const applyIngredientTotals = (meal: Meal, text: string): Meal => {
    const t = ingredientTotals(text);
    if (t.counted === 0) return { ...meal, ingredients: text };
    return {
      ...meal,
      ingredients: text,
      calories: String(t.kcal),
      protein: String(t.protein),
      carbs: String(t.carbs),
      fats: String(t.fat),
    };
  };
  const updateIngredients = (index: number, text: string) => {
    setMeals((prev) => prev.map((m, i) => (i === index ? applyIngredientTotals(m, text) : m)));
  };

  const cleanMeals = () => meals.filter(meal => meal.name.trim() !== '').map(({ _id, ...rest }) => rest);

  // Plan mode: save the meals currently in the form as a reusable template.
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
      const res = await fetch('/api/diet-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name,
          description,
          notes,
          targetCalories: targetCalories ? parseInt(targetCalories) : null,
          isShared: saveTemplateShared,
          meals: cleanMeals(),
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      // Template mode: save to the diet-templates API (no client / dates / week).
      if (isTemplateMode) {
        const method = template ? 'PUT' : 'POST';
        const body: any = {
          name: title,
          description,
          notes,
          targetCalories: targetCalories ? parseInt(targetCalories) : null,
          isShared,
          meals: cleanMeals(),
        };
        if (template) body.id = template.id;

        const res = await fetch('/api/diet-templates', {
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

      const method = diet ? 'PUT' : 'POST';
      const body: any = {
        title,
        description,
        weekNumber: parseInt(weekNumber),
        startDate,
        endDate,
        targetCalories: targetCalories ? parseInt(targetCalories) : null,
        notes,
        meals: cleanMeals(),
      };

      if (diet) {
        body.id = diet.id;
      } else {
        body.clientId = parseInt(clientId);
      }

      const res = await fetch('/api/diets', {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || `Failed to ${diet ? 'update' : 'create'} diet plan`);
        setLoading(false);
        return;
      }

      // Reset form
      setTitle('');
      setDescription('');
      setClientId('');
      setWeekNumber('1');
      setTargetCalories('');
      setNotes('');
      mealIdCounter.current = 1;
      setMeals([{ _id: 0, name: '', description: '', mealType: 'Breakfast', calories: '', protein: '', carbs: '', fats: '', ingredients: '', instructions: '', alternatives: '', day: 'Monday', time: '' }]);

      onSuccess();
      onClose();
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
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
                <div className="p-2 bg-green-500/20 rounded-lg">
                  {isTemplateMode ? <LayoutTemplate className="w-6 h-6 text-green-400" /> : <UtensilsCrossed className="w-6 h-6 text-green-400" />}
                </div>
                <h2 className="text-3xl font-bold text-white">
                  {isTemplateMode
                    ? (template ? 'Edit Diet Template' : 'Create Diet Template')
                    : (diet ? 'Edit Diet Plan' : 'Create Diet Plan')}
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
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                    <label className="flex items-center gap-2 text-green-200 text-sm font-medium mb-2">
                      <LayoutTemplate size={16} /> Start from a template (optional)
                    </label>
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => {
                        setSelectedTemplateId(e.target.value);
                        const tpl = templates.find((t) => t.id.toString() === e.target.value);
                        if (tpl) applyTemplate(tpl);
                      }}
                      className="w-full bg-brand-navy/50 border border-green-500/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-400"
                    >
                      <option value="">Choose a template to load its meals…</option>
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}{t.isShared ? ' (shared)' : ''} · {t.meals?.length || 0} meals
                        </option>
                      ))}
                    </select>
                    <p className="text-gray-400 text-xs mt-1.5">Loads meals into the form. Client, week and dates stay as you set them.</p>
                  </div>
                )}

                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                      {isTemplateMode ? 'Template Name *' : 'Diet Plan Title *'}
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                      placeholder={isTemplateMode ? 'e.g., 1800 kcal High-Protein Veg' : 'e.g., Week 1 - High Protein Diet'}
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
                      disabled={!!diet || clientsLoading}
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
                    {diet && (
                      <p className="text-gray-500 text-xs mt-1">Client cannot be changed when editing</p>
                    )}
                    {!diet && clientsLoading && (
                      <p className="text-gray-400 text-xs mt-1">Loading your clients...</p>
                    )}
                    {!diet && !clientsLoading && clients.length === 0 && (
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
                    placeholder={isTemplateMode ? 'Brief overview of this template...' : 'Brief overview of the diet plan...'}
                  />
                </div>

                {isTemplateMode ? (
                  <div className="space-y-4">
                    <div className="md:w-1/2">
                      <label className="block text-gray-300 text-sm font-medium mb-2">Target Calories</label>
                      <input
                        type="number"
                        value={targetCalories}
                        onChange={(e) => setTargetCalories(e.target.value)}
                        className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                        placeholder="2000"
                      />
                    </div>
                    <label className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-lg px-4 py-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isShared}
                        onChange={(e) => setIsShared(e.target.checked)}
                        className="w-4 h-4 accent-green-500"
                      />
                      <span className="text-sm text-gray-200">
                        Share with the whole team
                        <span className="block text-xs text-gray-400">Other coaches and trainers can load this template. Only you can edit or delete it.</span>
                      </span>
                    </label>
                  </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                      Target Calories
                    </label>
                    <input
                      type="number"
                      value={targetCalories}
                      onChange={(e) => setTargetCalories(e.target.value)}
                      className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-blue"
                      placeholder="2000"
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

                {/* Meals */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">Meals</h3>
                    <button
                      type="button"
                      onClick={addMeal}
                      className="flex items-center gap-2 bg-green-500/20 text-green-400 px-4 py-2 rounded-lg hover:bg-green-500/30 transition-all"
                    >
                      <Plus size={18} />
                      Add Meal
                    </button>
                  </div>

                  <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    {meals.map((meal, index) => (
                      <div
                        key={meal._id}
                        className="bg-white/5 border border-white/10 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-green-400 font-semibold">Meal {index + 1}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {meals.length > 1 && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => moveMeal(index, 'up')}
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
                                  onClick={() => moveMeal(index, 'down')}
                                  onMouseDown={() => startHoldMove(index, 'down')}
                                  onMouseUp={stopHoldMove}
                                  onMouseLeave={stopHoldMove}
                                  onTouchStart={() => startHoldMove(index, 'down')}
                                  onTouchEnd={stopHoldMove}
                                  disabled={index === meals.length - 1}
                                  className="text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors p-1"
                                  title="Hold to move down"
                                >
                                  <ChevronDown size={18} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeMeal(index)}
                                  className="text-red-400 hover:text-red-300 transition-colors p-1"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={meal.name}
                            onChange={(e) => updateMeal(index, 'name', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                            placeholder="Meal name *"
                            required
                          />

                          <select
                            value={meal.mealType}
                            onChange={(e) => updateMeal(index, 'mealType', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                          >
                            {mealTypes.map((type) => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>

                          <select
                            value={meal.day}
                            onChange={(e) => updateMeal(index, 'day', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                          >
                            {days.map((day) => (
                              <option key={day} value={day}>{day}</option>
                            ))}
                          </select>

                          <input
                            type="time"
                            value={meal.time}
                            onChange={(e) => updateMeal(index, 'time', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                          />

                          <input
                            type="number"
                            value={meal.calories}
                            onChange={(e) => updateMeal(index, 'calories', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                            placeholder="Calories"
                          />

                          <input
                            type="number"
                            step="0.1"
                            value={meal.protein}
                            onChange={(e) => updateMeal(index, 'protein', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                            placeholder="Protein (g)"
                          />

                          <input
                            type="number"
                            step="0.1"
                            value={meal.carbs}
                            onChange={(e) => updateMeal(index, 'carbs', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                            placeholder="Carbs (g)"
                          />

                          <input
                            type="number"
                            step="0.1"
                            value={meal.fats}
                            onChange={(e) => updateMeal(index, 'fats', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                            placeholder="Fats (g)"
                          />

                          <div className="md:col-span-2">
                            <textarea
                              value={meal.ingredients}
                              onChange={(e) => updateIngredients(index, e.target.value)}
                              className="w-full bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue"
                              rows={2}
                              placeholder="Ingredients, e.g. Rolled oats (40 g), Milk (150 ml), Whey protein (1 scoop). Calories and macros fill in automatically."
                            />
                            <IngredientBreakdown
                              text={meal.ingredients}
                              onRecalculate={() => updateIngredients(index, meal.ingredients)}
                            />
                          </div>

                          <textarea
                            value={meal.instructions}
                            onChange={(e) => updateMeal(index, 'instructions', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue md:col-span-2"
                            rows={2}
                            placeholder="Preparation instructions..."
                          />

                          <textarea
                            value={meal.alternatives}
                            onChange={(e) => updateMeal(index, 'alternatives', e.target.value)}
                            className="bg-brand-navy/50 border border-yellow-500/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-500 md:col-span-2"
                            rows={2}
                            placeholder="Alternative food choices (e.g., swap chicken for paneer, rice for quinoa...)"
                          />

                          <textarea
                            value={meal.description}
                            onChange={(e) => updateMeal(index, 'description', e.target.value)}
                            className="bg-brand-navy/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-blue md:col-span-2"
                            rows={2}
                            placeholder="Additional notes..."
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
                        className="flex items-center gap-2 text-green-300 hover:text-green-200 text-sm font-medium transition-colors"
                      >
                        <Save size={16} /> Save these meals as a reusable template
                      </button>
                    ) : (
                      <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 space-y-3">
                        <label className="block text-green-200 text-sm font-medium">Save as template</label>
                        <input
                          type="text"
                          value={saveTemplateName}
                          onChange={(e) => setSaveTemplateName(e.target.value)}
                          className="w-full bg-brand-navy/50 border border-green-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-green-400"
                          placeholder="Template name"
                        />
                        <label className="flex items-center gap-2 text-sm text-gray-200 cursor-pointer">
                          <input type="checkbox" checked={saveTemplateShared} onChange={(e) => setSaveTemplateShared(e.target.checked)} className="w-4 h-4 accent-green-500" />
                          Share with the whole team
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleSaveAsTemplate}
                            disabled={savingTemplate}
                            className="bg-green-500/30 text-green-100 px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-500/40 transition-all disabled:opacity-50"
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
                    {templateMsg && <p className="text-xs mt-2 text-green-300 inline-flex items-center gap-1">{templateMsg === 'Saved as template' && <Check className="w-3.5 h-3.5" aria-hidden />}{templateMsg}</p>}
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
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50"
                  >
                    {loading
                      ? (isTemplateMode ? (template ? 'Updating…' : 'Saving…') : (diet ? 'Updating...' : 'Creating...'))
                      : (isTemplateMode ? (template ? 'Update Template' : 'Save Template') : (diet ? 'Update Diet Plan' : 'Create Diet Plan'))}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
