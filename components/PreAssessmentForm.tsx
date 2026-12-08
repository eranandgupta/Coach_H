'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Heart,
  Activity,
  Utensils,
  Target,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  Loader2,
  X, Salad, Egg, Drumstick, CalendarDays, Flame, Stethoscope, Trophy, BicepsFlexed,
  type LucideIcon,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CURRENT_DIET_MEALS, STEPS_OPTIONS, WATER_OPTIONS, type CurrentDietMeal } from '@/lib/assessmentOptions';

interface AssessmentData {
  dateOfBirth?: string;
  height?: string | number;
  weight?: string | number;
  fatPercentage?: string | number;
  address?: string;
  emergencyContact?: string;
  heartCondition?: boolean;
  chestPainActivity?: boolean;
  chestPainRest?: boolean;
  dizzinessBalance?: boolean;
  boneJointProblem?: boolean;
  pregnant?: boolean;
  recentSurgery?: boolean;
  takingMedication?: boolean;
  medicationDetails?: string;
  smoking?: boolean;
  smokingAmount?: string;
  alcohol?: boolean;
  alcoholGlassesPerWeek?: string | number;
  sleepHours?: string | number;
  jobType?: string;
  jobDescription?: string;
  jobRequiresTravel?: boolean;
  stressLevel?: string | number;
  familyOverweight?: string | string[];
  overweightAsChild?: boolean;
  overweightAges?: string;
  bestShapePeriod?: string;
  exercisingConsistently?: boolean;
  currentFitnessLevel?: string | number;
  mealsPerDay?: string | number;
  skipMeals?: boolean;
  eatBreakfast?: boolean;
  eatLateNight?: string;
  energyDrops?: boolean;
  energyDropTime?: string;
  takingSupplements?: boolean;
  supplementsList?: string;
  mealLocation?: string;
  eatOutsidePerWeek?: string | number;
  eatingReasons?: string | string[];
  eatPastFullness?: string;
  highSugarFoods?: string;
  dietPreference?: string;
  nonVegRestrictedDays?: string;
  goalLoseFat?: boolean;
  goalRehabilitate?: boolean;
  goalSportsTraining?: boolean;
  goalMuscleGain?: boolean;
  goalOther?: string;
  specialConditions?: string;
  currentDiet?: Partial<Record<CurrentDietMeal, string>> | null;
  currentWorkoutRoutine?: string;
  allergies?: string;
  waterIntake?: string;
  dailySteps?: string;
}

interface PreAssessmentFormProps {
  userId: number;
  initialData?: AssessmentData | null;
  isEditMode?: boolean;
  planName?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
  // Couple flow: when provided, the form hands its built payload up instead of
  // POSTing itself (the CoupleAssessmentFlow wrapper submits both partners together).
  onComplete?: (payload: Record<string, any>) => void | Promise<void>;
  partnerLabel?: string;       // e.g. "Partner 1 (You)" — shown in the header for couples
  submitButtonLabel?: string;  // override the final button text (e.g. "Continue to Partner 2")
}

type Step = 'personal' | 'parq' | 'lifestyle' | 'fitness' | 'nutrition' | 'goals';

export default function PreAssessmentForm({ userId, initialData, isEditMode = false, planName = '', onSuccess, onCancel, onComplete, partnerLabel, submitButtonLabel }: PreAssessmentFormProps) {
  const isLiveSessionPlan = planName === 'She Strong Program' || planName === 'Active Parents Program';
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>('personal');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  // Helper to parse JSON arrays from initial data
  const parseArrayField = (value: string | string[] | undefined): string[] => {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  // Helper to format date for input
  const formatDateForInput = (date: string | Date | undefined): string => {
    if (!date) return '';
    try {
      const d = new Date(date);
      return d.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const [formData, setFormData] = useState({
    // Personal Information
    dateOfBirth: formatDateForInput(initialData?.dateOfBirth),
    height: initialData?.height?.toString() || '',
    weight: initialData?.weight?.toString() || '',
    fatPercentage: initialData?.fatPercentage?.toString() || '',
    address: initialData?.address || '',
    emergencyContact: initialData?.emergencyContact || '',

    // PAR-Q Form
    heartCondition: initialData?.heartCondition || false,
    chestPainActivity: initialData?.chestPainActivity || false,
    chestPainRest: initialData?.chestPainRest || false,
    dizzinessBalance: initialData?.dizzinessBalance || false,
    boneJointProblem: initialData?.boneJointProblem || false,
    pregnant: initialData?.pregnant || false,
    recentSurgery: initialData?.recentSurgery || false,
    takingMedication: initialData?.takingMedication || false,
    medicationDetails: initialData?.medicationDetails || '',

    // Lifestyle
    smoking: initialData?.smoking || false,
    smokingAmount: initialData?.smokingAmount || '',
    alcohol: initialData?.alcohol || false,
    alcoholGlassesPerWeek: initialData?.alcoholGlassesPerWeek?.toString() || '',
    sleepHours: initialData?.sleepHours?.toString() || '',
    jobType: initialData?.jobType || '',
    jobDescription: initialData?.jobDescription || '',
    jobRequiresTravel: initialData?.jobRequiresTravel || false,
    stressLevel: initialData?.stressLevel?.toString() || '',
    familyOverweight: parseArrayField(initialData?.familyOverweight) as string[],
    overweightAsChild: initialData?.overweightAsChild || false,
    overweightAges: initialData?.overweightAges || '',

    // Fitness History
    bestShapePeriod: initialData?.bestShapePeriod || '',
    exercisingConsistently: initialData?.exercisingConsistently || false,
    currentFitnessLevel: initialData?.currentFitnessLevel?.toString() || '',

    // Nutrition
    mealsPerDay: initialData?.mealsPerDay?.toString() || '',
    skipMeals: initialData?.skipMeals || false,
    eatBreakfast: initialData?.eatBreakfast ?? true,
    eatLateNight: initialData?.eatLateNight || '',
    energyDrops: initialData?.energyDrops || false,
    energyDropTime: initialData?.energyDropTime || '',
    takingSupplements: initialData?.takingSupplements || false,
    supplementsList: initialData?.supplementsList || '',
    mealLocation: initialData?.mealLocation || '',
    eatOutsidePerWeek: initialData?.eatOutsidePerWeek?.toString() || '',
    eatingReasons: parseArrayField(initialData?.eatingReasons) as string[],
    eatPastFullness: initialData?.eatPastFullness || '',
    highSugarFoods: initialData?.highSugarFoods || '',
    dietPreference: initialData?.dietPreference || '',
    nonVegRestrictedDays: initialData?.nonVegRestrictedDays || '',

    // Goals
    goalLoseFat: initialData?.goalLoseFat || false,
    goalRehabilitate: initialData?.goalRehabilitate || false,
    goalSportsTraining: initialData?.goalSportsTraining || false,
    goalMuscleGain: initialData?.goalMuscleGain || false,
    goalOther: initialData?.goalOther || '',
    specialConditions: initialData?.specialConditions || '',
    currentDiet: {
      breakfast: initialData?.currentDiet?.breakfast || '',
      brunch: initialData?.currentDiet?.brunch || '',
      lunch: initialData?.currentDiet?.lunch || '',
      snack: initialData?.currentDiet?.snack || '',
      dinner: initialData?.currentDiet?.dinner || '',
    } as Record<CurrentDietMeal, string>,
    currentWorkoutRoutine: initialData?.currentWorkoutRoutine || '',
    allergies: initialData?.allergies || '',
    waterIntake: initialData?.waterIntake || '',
    dailySteps: initialData?.dailySteps || '',
  });

  const allSteps: { id: Step; title: string; icon: any }[] = [
    { id: 'personal', title: 'Personal Info', icon: User },
    { id: 'parq', title: 'Health Check', icon: Heart },
    { id: 'lifestyle', title: 'Lifestyle', icon: Activity },
    { id: 'fitness', title: 'Fitness History', icon: Activity },
    { id: 'nutrition', title: 'Nutrition', icon: Utensils },
    { id: 'goals', title: 'Your Goals', icon: Target },
  ];
  const steps = isLiveSessionPlan ? allSteps.filter(s => s.id !== 'goals') : allSteps;

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStep(steps[currentStepIndex + 1].id);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(steps[currentStepIndex - 1].id);
    }
  };

  // Build the normalized payload (arrays stringified, numbers parsed) — shared by the
  // normal submit and the couple flow so both partners are stored in the same shape.
  const buildPayload = () => ({
    ...formData,
    familyOverweight: JSON.stringify(formData.familyOverweight),
    eatingReasons: JSON.stringify(formData.eatingReasons),
    alcoholGlassesPerWeek: formData.alcoholGlassesPerWeek ? parseInt(formData.alcoholGlassesPerWeek) : null,
    sleepHours: formData.sleepHours ? parseInt(formData.sleepHours) : null,
    stressLevel: formData.stressLevel ? parseInt(formData.stressLevel) : null,
    currentFitnessLevel: formData.currentFitnessLevel ? parseInt(formData.currentFitnessLevel) : null,
    mealsPerDay: formData.mealsPerDay ? parseInt(formData.mealsPerDay) : null,
    eatOutsidePerWeek: formData.eatOutsidePerWeek ? parseInt(formData.eatOutsidePerWeek) : null,
    // The routine only applies to someone who is exercising.
    currentWorkoutRoutine: formData.exercisingConsistently ? formData.currentWorkoutRoutine.trim() || null : null,
  });

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const payload = buildPayload();

      // Couple flow: hand this partner's payload up to the wrapper, which collects both
      // partners and submits them together. The form does not POST or redirect itself.
      if (onComplete) {
        await onComplete(payload);
        return;
      }

      const response = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...payload }),
      });

      if (response.ok) {
        // GA4 conversion tracking
        if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
          (window as any).gtag('event', 'assessment_submit', {
            event_category: 'conversion',
            event_label: 'Fitness Assessment Completed',
            value: 1,
          });
        }
        if (isEditMode && onSuccess) {
          onSuccess();
        } else {
          router.push('/dashboard');
          router.refresh();
        }
      } else {
        alert('Failed to submit assessment. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting assessment:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleArrayValue = (field: 'familyOverweight' | 'eatingReasons', value: string) => {
    setFormData((prev) => {
      // If selecting "None", clear other selections
      if (value === 'None') {
        return { ...prev, [field]: prev[field].includes('None') ? [] : ['None'] };
      }
      // If selecting other option, remove "None" if present
      const newArray = prev[field].filter((v) => v !== 'None');
      if (newArray.includes(value)) {
        return { ...prev, [field]: newArray.filter((v) => v !== value) };
      }
      return { ...prev, [field]: [...newArray, value] };
    });
  };

  // Validation functions for each step
  const validatePersonalStep = (): string[] => {
    const stepErrors: string[] = [];
    if (!formData.dateOfBirth) stepErrors.push('Date of Birth is required');
    if (!formData.height) stepErrors.push('Height is required');
    if (!formData.weight) stepErrors.push('Weight is required');
    if (!formData.address) stepErrors.push('Address is required');
    if (!formData.emergencyContact) stepErrors.push('Emergency Contact is required');
    return stepErrors;
  };

  const validateParqStep = (): string[] => {
    const stepErrors: string[] = [];
    if (formData.takingMedication && !formData.medicationDetails) {
      stepErrors.push('Please describe your medications');
    }
    return stepErrors;
  };

  const validateLifestyleStep = (): string[] => {
    const stepErrors: string[] = [];
    if (formData.smoking && !formData.smokingAmount) stepErrors.push('Please specify how many cigarettes per day');
    if (formData.alcohol && !formData.alcoholGlassesPerWeek) stepErrors.push('Please specify alcohol glasses per week');
    if (!formData.sleepHours) stepErrors.push('Sleep hours is required');
    if (!isLiveSessionPlan && !formData.jobType) stepErrors.push('Job type is required');
    if (!formData.stressLevel) stepErrors.push('Stress level is required');
    if (formData.familyOverweight.length === 0) stepErrors.push('Please select family members who are overweight or select "None"');
    if (formData.overweightAsChild && !formData.overweightAges) stepErrors.push('Please specify at what age(s) you were overweight');
    return stepErrors;
  };

  const validateFitnessStep = (): string[] => {
    const stepErrors: string[] = [];
    if (!formData.bestShapePeriod) stepErrors.push('Please describe when you were in best shape');
    if (!formData.currentFitnessLevel) stepErrors.push('Current fitness level is required');
    if (formData.exercisingConsistently && !formData.currentWorkoutRoutine.trim()) stepErrors.push('Please describe your current workout routine');
    if (!formData.dailySteps) stepErrors.push('Please select your average daily steps');
    return stepErrors;
  };

  const validateNutritionStep = (): string[] => {
    const stepErrors: string[] = [];
    if (!Object.values(formData.currentDiet).some((v) => v.trim())) stepErrors.push('Please tell us what you currently eat in a day');
    if (!formData.allergies.trim()) stepErrors.push('Please list any food or supplement allergies, or write "None"');
    if (!formData.waterIntake) stepErrors.push('Please select your daily water intake');
    if (!formData.mealsPerDay) stepErrors.push('Meals per day is required');
    if (!formData.eatLateNight) stepErrors.push('Please select late night eating frequency');
    if (formData.energyDrops && !formData.energyDropTime) stepErrors.push('Please specify when you feel energy drops');
    if (formData.takingSupplements && !formData.supplementsList) stepErrors.push('Please list your supplements');
    if (!isLiveSessionPlan && !formData.mealLocation) stepErrors.push('Please select where you usually eat meals');
    if (!isLiveSessionPlan && !formData.eatOutsidePerWeek && formData.eatOutsidePerWeek !== '0') stepErrors.push('Please specify how often you eat outside');
    if (formData.eatingReasons.length === 0) stepErrors.push('Please select eating reasons or select "Hunger Only"');
    if (!formData.eatPastFullness) stepErrors.push('Please select how often you eat past fullness');
    if (!formData.highSugarFoods) stepErrors.push('Please select sugar consumption frequency');
    if (!formData.dietPreference) stepErrors.push('Please select your diet preference');
    if (formData.dietPreference === 'non-veg-restricted' && !formData.nonVegRestrictedDays) stepErrors.push('Please specify which days you cannot eat non-veg');
    return stepErrors;
  };

  const validateGoalsStep = (): string[] => {
    const stepErrors: string[] = [];
    const hasGoal = formData.goalLoseFat || formData.goalRehabilitate || formData.goalSportsTraining || formData.goalMuscleGain || formData.goalOther;
    if (!hasGoal) stepErrors.push('Please select at least one fitness goal');
    return stepErrors;
  };

  const validateCurrentStep = (): boolean => {
    let stepErrors: string[] = [];
    switch (currentStep) {
      case 'personal': stepErrors = validatePersonalStep(); break;
      case 'parq': stepErrors = validateParqStep(); break;
      case 'lifestyle': stepErrors = validateLifestyleStep(); break;
      case 'fitness': stepErrors = validateFitnessStep(); break;
      case 'nutrition': stepErrors = validateNutritionStep(); break;
      case 'goals': stepErrors = validateGoalsStep(); break;
    }
    setErrors(stepErrors);
    return stepErrors.length === 0;
  };

  const handleNextWithValidation = () => {
    if (validateCurrentStep()) {
      setErrors([]);
      handleNext();
    }
  };

  const handleSubmitWithValidation = async () => {
    if (validateCurrentStep()) {
      setErrors([]);
      await handleSubmit();
    }
  };

  // Scroll handling. The old step indicator called scrollIntoView from a ref
  // callback on EVERY render, so each keystroke/tap yanked the page back up to
  // the progress bar. Now we only scroll on an actual step change (to the top
  // of the form) and when validation errors appear (to the error box).
  const rootRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    rootRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [currentStep]);

  useEffect(() => {
    if (errors.length > 0) errorRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [errors]);

  const set = (patch: Partial<typeof formData>) => setFormData((prev) => ({ ...prev, ...patch }));
  const step = steps[currentStepIndex];
  const isLastStep = currentStepIndex === steps.length - 1;

  return (
    <div ref={rootRef} className="pa-root bg-brand-navy px-4 pt-5 sm:pt-10">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-5 sm:mb-8 sm:text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
            {isEditMode ? 'Edit Assessment' : 'Pre-Assessment'}
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-gray-400 sm:mt-2 sm:text-base">
            {isEditMode
              ? 'Update your information to keep your fitness plan accurate'
              : 'A few quick questions so your coach can build a plan made for you'}
          </p>
          {partnerLabel && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-pink-500/30 bg-pink-500/10 px-3.5 py-1.5">
              <Heart size={14} className="fill-pink-400 text-pink-400" />
              <span className="text-xs font-semibold text-pink-300 sm:text-sm">{partnerLabel}</span>
            </div>
          )}
        </div>

        {/* Progress — compact bar on phones */}
        <div className="mb-5 sm:hidden">
          <div className="flex items-baseline justify-between">
            <span className="text-[15px] font-semibold text-white">{step.title}</span>
            <span className="text-xs font-medium text-gray-400">
              Step {currentStepIndex + 1} of {steps.length}
            </span>
          </div>
          <div className="mt-2.5 flex gap-1.5">
            {steps.map((s, idx) => (
              <div
                key={s.id}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                  idx <= currentStepIndex ? 'bg-brand-blue' : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Progress — step circles on tablet / desktop */}
        <div className="mb-8 hidden items-start sm:flex">
          {steps.map((s, index) => {
            const Icon = s.icon;
            const isActive = s.id === currentStep;
            const isCompleted = index < currentStepIndex;
            return (
              <div key={s.id} className={`flex items-start ${index < steps.length - 1 ? 'flex-1' : ''}`}>
                <div className="flex w-20 flex-col items-center">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all ${
                      isActive
                        ? 'border-brand-blue bg-brand-blue text-white'
                        : isCompleted
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-600 bg-brand-navy-light text-gray-400'
                    }`}
                  >
                    {isCompleted ? <CheckCircle size={20} /> : <Icon size={18} />}
                  </div>
                  <span
                    className={`mt-2 text-center text-xs font-medium ${
                      isActive ? 'text-brand-blue' : isCompleted ? 'text-green-400' : 'text-gray-500'
                    }`}
                  >
                    {s.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`mt-[22px] h-0.5 flex-1 ${isCompleted ? 'bg-green-500' : 'bg-gray-700'}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Error Messages */}
        {errors.length > 0 && (
          <div ref={errorRef} className="mb-4 scroll-mt-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
            <p className="mb-1.5 text-sm font-semibold text-red-400">Please complete the following:</p>
            <ul className="list-inside list-disc space-y-1 text-sm text-red-300">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Form Content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-white/[0.08] bg-brand-navy-light p-4 sm:p-8"
        >
          {/* Personal Information */}
          {currentStep === 'personal' && (
            <div className="space-y-5">
              <StepTitle title="Personal Information" />

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <Field label="Date of Birth" required>
                    <div className="relative">
                    {!formData.dateOfBirth && (
                      <span aria-hidden className="ios-date-placeholder pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-gray-500">
                        Select date
                      </span>
                    )}
                    <input
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => set({ dateOfBirth: e.target.value })}
                      autoComplete="bday"
                      className={`${inputCls} appearance-none [&::-webkit-date-and-time-value]:text-left`}
                      required
                    />
                    </div>
                  </Field>
                </div>

                <Field label="Height (cm)" required>
                  <input
                    type="number"
                    inputMode="decimal"
                    enterKeyHint="next"
                    value={formData.height}
                    onChange={(e) => set({ height: e.target.value })}
                    className={inputCls}
                    placeholder="170"
                    required
                  />
                </Field>

                <Field label="Weight (kg)" required>
                  <input
                    type="number"
                    inputMode="decimal"
                    enterKeyHint="next"
                    value={formData.weight}
                    onChange={(e) => set({ weight: e.target.value })}
                    className={inputCls}
                    placeholder="70"
                    required
                  />
                </Field>

                <div className="col-span-2 sm:col-span-1">
                  <Field label="Body fat %" optional>
                    <input
                      type="number"
                      inputMode="decimal"
                      enterKeyHint="next"
                      value={formData.fatPercentage}
                      onChange={(e) => set({ fatPercentage: e.target.value })}
                      className={inputCls}
                      placeholder="20"
                    />
                  </Field>
                </div>
              </div>

              <Field label="Address" required>
                <textarea
                  value={formData.address}
                  onChange={(e) => set({ address: e.target.value })}
                  autoComplete="street-address"
                  className={textareaCls}
                  rows={2}
                  placeholder="Your address"
                  required
                />
              </Field>

              <Field label="Emergency Contact" required>
                <input
                  type="text"
                  enterKeyHint="done"
                  value={formData.emergencyContact}
                  onChange={(e) => set({ emergencyContact: e.target.value })}
                  className={inputCls}
                  placeholder="Name and phone number"
                  required
                />
              </Field>
            </div>
          )}

          {/* PAR-Q Form */}
          {currentStep === 'parq' && (
            <div className="space-y-5">
              <StepTitle
                title="Health Screening"
                subtitle="Please answer honestly. This helps us create a safe program for you."
              />

              <div className="space-y-3">
                {([
                  { key: 'heartCondition', label: 'Has your doctor ever said that you have a heart condition?' },
                  { key: 'chestPainActivity', label: 'Do you frequently have pains in your chest when you perform physical activity?' },
                  { key: 'chestPainRest', label: 'Have you had chest pain when you were not doing physical activity?' },
                  { key: 'dizzinessBalance', label: 'Do you lose your balance due to dizziness or do you ever lose consciousness?' },
                  { key: 'boneJointProblem', label: 'Do you have a bone, joint or any other health problem that causes you pain or limitations?' },
                  { key: 'pregnant', label: 'Are you pregnant now or have given birth within the last 6 months?' },
                  { key: 'recentSurgery', label: 'Have you had a recent surgery?' },
                  { key: 'takingMedication', label: 'Do you take any medications, either prescription or non-prescription, on a regular basis?' },
                ] as const).map((item) => (
                  <YesNo
                    key={item.key}
                    label={item.label}
                    value={formData[item.key]}
                    onChange={(v) => set({ [item.key]: v })}
                    yesTone="risk"
                  >
                    {item.key === 'takingMedication' && formData.takingMedication && (
                      <textarea
                        value={formData.medicationDetails}
                        onChange={(e) => set({ medicationDetails: e.target.value })}
                        className={textareaCls}
                        rows={3}
                        placeholder="Which medications, and what are they for?"
                      />
                    )}
                  </YesNo>
                ))}
              </div>
            </div>
          )}

          {/* Lifestyle Questions */}
          {currentStep === 'lifestyle' && (
            <div className="space-y-5">
              <StepTitle title="Lifestyle" />

              <YesNo
                label="Do you smoke?"
                value={formData.smoking}
                onChange={(v) => set(v ? { smoking: true } : { smoking: false, smokingAmount: '' })}
              >
                {formData.smoking && (
                  <input
                    type="text"
                    enterKeyHint="done"
                    value={formData.smokingAmount}
                    onChange={(e) => set({ smokingAmount: e.target.value })}
                    className={inputCls}
                    placeholder="How many per day?"
                  />
                )}
              </YesNo>

              <YesNo
                label="Do you drink alcohol?"
                value={formData.alcohol}
                onChange={(v) => set(v ? { alcohol: true } : { alcohol: false, alcoholGlassesPerWeek: '' })}
              >
                {formData.alcohol && (
                  <input
                    type="number"
                    inputMode="numeric"
                    enterKeyHint="done"
                    value={formData.alcoholGlassesPerWeek}
                    onChange={(e) => set({ alcoholGlassesPerWeek: e.target.value })}
                    className={inputCls}
                    placeholder="How many glasses per week?"
                  />
                )}
              </YesNo>

              <Field label="How many hours do you usually sleep at night?" required>
                <input
                  type="number"
                  inputMode="numeric"
                  enterKeyHint="done"
                  value={formData.sleepHours}
                  onChange={(e) => set({ sleepHours: e.target.value })}
                  className={inputCls}
                  placeholder="7"
                  min="1"
                  max="24"
                  required
                />
              </Field>

              {/* Job Type, Job Description, Job Travel - hidden for live session plans */}
              {!isLiveSessionPlan && (
                <>
                  <Field label="What type of job do you have?" required>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: 'sedentary', label: 'Sedentary' },
                        { value: 'active', label: 'Active' },
                        { value: 'physically-demanding', label: 'Physically demanding' },
                      ].map((o) => (
                        <Chip key={o.value} active={formData.jobType === o.value} onClick={() => set({ jobType: o.value })}>
                          {o.label}
                        </Chip>
                      ))}
                    </div>
                  </Field>

                  <Field label="Describe your job" optional>
                    <textarea
                      value={formData.jobDescription || ''}
                      onChange={(e) => set({ jobDescription: e.target.value })}
                      className={textareaCls}
                      placeholder="e.g. Software engineer, sitting at a desk 8-9 hours a day"
                      rows={3}
                    />
                  </Field>

                  <YesNo
                    label="Does your job require travel?"
                    value={formData.jobRequiresTravel}
                    onChange={(v) => set({ jobRequiresTravel: v })}
                  />
                </>
              )}

              <Field label="Your stress level" hint="1 = very low, 10 = very high" required>
                <Scale value={formData.stressLevel} onChange={(v) => set({ stressLevel: v })} low="Very low" high="Very high" />
              </Field>

              <Field label="Is anyone in your family overweight?" hint="Select all that apply" required>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {['None', 'Mother', 'Father', 'Sibling', 'Grandparent'].map((member) => (
                    <Chip
                      key={member}
                      active={formData.familyOverweight.includes(member)}
                      onClick={() => toggleArrayValue('familyOverweight', member)}
                    >
                      {member}
                    </Chip>
                  ))}
                </div>
              </Field>

              <YesNo
                label="Were you overweight as a child?"
                value={formData.overweightAsChild}
                onChange={(v) => set(v ? { overweightAsChild: true } : { overweightAsChild: false, overweightAges: '' })}
              >
                {formData.overweightAsChild && (
                  <input
                    type="text"
                    enterKeyHint="done"
                    value={formData.overweightAges}
                    onChange={(e) => set({ overweightAges: e.target.value })}
                    className={inputCls}
                    placeholder="At what age(s)?"
                  />
                )}
              </YesNo>
            </div>
          )}

          {/* Fitness History */}
          {currentStep === 'fitness' && (
            <div className="space-y-5">
              <StepTitle title="Fitness History" />

              <Field label="When were you in the best shape of your life?" required>
                <input
                  type="text"
                  enterKeyHint="done"
                  value={formData.bestShapePeriod}
                  onChange={(e) => set({ bestShapePeriod: e.target.value })}
                  className={inputCls}
                  placeholder="e.g. 2 years ago, in college, never"
                  required
                />
              </Field>

              <YesNo
                label="Have you been exercising consistently for the past 3 months?"
                required
                value={formData.exercisingConsistently}
                onChange={(v) => set({ exercisingConsistently: v })}
              >
                {formData.exercisingConsistently && (
                  <div>
                    <p className="mb-2 text-sm text-gray-300">
                      What is your current workout routine? <span className="text-red-400">*</span>
                    </p>
                    <textarea
                      value={formData.currentWorkoutRoutine}
                      onChange={(e) => set({ currentWorkoutRoutine: e.target.value })}
                      className={textareaCls}
                      rows={3}
                      placeholder="e.g. Gym 5 days a week (push/pull/legs) + 30 min cardio, or a 45 min morning walk + yoga twice a week"
                    />
                  </div>
                )}
              </YesNo>

              <Field label="Your current fitness level" hint="1 = lowest, 10 = best" required>
                <Scale
                  value={formData.currentFitnessLevel}
                  onChange={(v) => set({ currentFitnessLevel: v })}
                  low="Lowest"
                  high="Best"
                />
              </Field>

              <Field label="How many steps do you walk on an average day?" required>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {STEPS_OPTIONS.map((o) => (
                    <Chip key={o.value} active={formData.dailySteps === o.value} onClick={() => set({ dailySteps: o.value })}>
                      {o.label}
                    </Chip>
                  ))}
                </div>
              </Field>
            </div>
          )}

          {/* Nutrition Questions */}
          {currentStep === 'nutrition' && (
            <div className="space-y-5">
              <StepTitle title="Nutrition" />

              <Field
                label="What do you eat on a typical day right now?"
                hint="Write what and roughly how much. Leave a meal blank if you skip it."
                required
              >
                <div className="space-y-3">
                  {CURRENT_DIET_MEALS.map((m) => (
                    <div key={m.key}>
                      <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">{m.label}</p>
                      <input
                        type="text"
                        enterKeyHint="next"
                        value={formData.currentDiet[m.key]}
                        onChange={(e) => {
                          const v = e.target.value;
                          setFormData((prev) => ({ ...prev, currentDiet: { ...prev.currentDiet, [m.key]: v } }));
                        }}
                        className={inputCls}
                        placeholder={m.placeholder}
                      />
                    </div>
                  ))}
                </div>
              </Field>

              <Field label="Any food or supplement allergies?" required>
                <input
                  type="text"
                  enterKeyHint="done"
                  value={formData.allergies}
                  onChange={(e) => set({ allergies: e.target.value })}
                  className={inputCls}
                  placeholder='e.g. peanuts, lactose. Write "None" if none'
                />
              </Field>

              <Field label="How much water do you drink in a day?" required>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {WATER_OPTIONS.map((o) => (
                    <Chip key={o.value} active={formData.waterIntake === o.value} onClick={() => set({ waterIntake: o.value })}>
                      {o.label}
                    </Chip>
                  ))}
                </div>
              </Field>

              <Field label="How many times a day do you eat (including snacks)?" required>
                <input
                  type="number"
                  inputMode="numeric"
                  enterKeyHint="done"
                  value={formData.mealsPerDay}
                  onChange={(e) => set({ mealsPerDay: e.target.value })}
                  className={inputCls}
                  placeholder="3"
                  min="1"
                  required
                />
              </Field>

              <YesNo label="Do you skip meals?" value={formData.skipMeals} onChange={(v) => set({ skipMeals: v })} />
              <YesNo label="Do you eat breakfast?" value={formData.eatBreakfast} onChange={(v) => set({ eatBreakfast: v })} />

              <Field label="Do you eat late at night?" required>
                <div className="grid grid-cols-3 gap-2">
                  {['sometimes', 'often', 'never'].map((freq) => (
                    <Chip key={freq} active={formData.eatLateNight === freq} onClick={() => set({ eatLateNight: freq })} className="capitalize">
                      {freq}
                    </Chip>
                  ))}
                </div>
              </Field>

              <YesNo
                label="Do you feel drops in your energy during the day?"
                value={formData.energyDrops}
                onChange={(v) => set(v ? { energyDrops: true } : { energyDrops: false, energyDropTime: '' })}
              >
                {formData.energyDrops && (
                  <input
                    type="text"
                    enterKeyHint="done"
                    value={formData.energyDropTime}
                    onChange={(e) => set({ energyDropTime: e.target.value })}
                    className={inputCls}
                    placeholder="When? e.g. after lunch, around 4 pm"
                  />
                )}
              </YesNo>

              <YesNo
                label="Are you taking any food supplements?"
                value={formData.takingSupplements}
                onChange={(v) => set(v ? { takingSupplements: true } : { takingSupplements: false, supplementsList: '' })}
              >
                {formData.takingSupplements && (
                  <textarea
                    value={formData.supplementsList}
                    onChange={(e) => set({ supplementsList: e.target.value })}
                    className={textareaCls}
                    rows={2}
                    placeholder="Please list the supplements"
                  />
                )}
              </YesNo>

              {!isLiveSessionPlan && (
                <Field label="At work or school, do you usually:" required>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'eat-outside', label: 'Eat outside' },
                      { value: 'bring-food', label: 'Bring food' },
                    ].map((option) => (
                      <Chip key={option.value} active={formData.mealLocation === option.value} onClick={() => set({ mealLocation: option.value })}>
                        {option.label}
                      </Chip>
                    ))}
                  </div>
                </Field>
              )}

              {!isLiveSessionPlan && (
                <Field label="How many times per week do you eat outside?" required>
                  <input
                    type="number"
                    inputMode="numeric"
                    enterKeyHint="done"
                    value={formData.eatOutsidePerWeek}
                    onChange={(e) => set({ eatOutsidePerWeek: e.target.value })}
                    className={inputCls}
                    placeholder="3"
                    min="0"
                    required
                  />
                </Field>
              )}

              <Field label="Besides hunger, why else do you eat?" hint="Select all that apply" required>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {['Hunger Only', 'Boredom', 'Social', 'Stressed', 'Tired', 'Depressed', 'Happy', 'Nervous'].map((reason) => {
                    const value = reason === 'Hunger Only' ? 'None' : reason;
                    return (
                      <Chip
                        key={reason}
                        active={formData.eatingReasons.includes(value)}
                        onClick={() => toggleArrayValue('eatingReasons', value)}
                      >
                        {reason}
                      </Chip>
                    );
                  })}
                </div>
              </Field>

              <Field label="Do you eat past the point of fullness?" required>
                <div className="grid grid-cols-3 gap-2">
                  {['often', 'sometimes', 'never'].map((freq) => (
                    <Chip key={freq} active={formData.eatPastFullness === freq} onClick={() => set({ eatPastFullness: freq })} className="capitalize">
                      {freq}
                    </Chip>
                  ))}
                </div>
              </Field>

              <Field label="Do you eat foods high in sugar?" required>
                <div className="grid grid-cols-3 gap-2">
                  {['often', 'sometimes', 'never'].map((freq) => (
                    <Chip key={freq} active={formData.highSugarFoods === freq} onClick={() => set({ highSugarFoods: freq })} className="capitalize">
                      {freq}
                    </Chip>
                  ))}
                </div>
              </Field>

              <Field label="What is your diet preference?" required>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
                  {[
                    { value: 'pure-veg', label: 'Pure Vegetarian', icon: Salad, desc: 'No meat, fish, or eggs' },
                    { value: 'eggetarian', label: 'Eggetarian', icon: Egg, desc: 'Vegetarian + eggs' },
                    { value: 'non-veg', label: 'Non-Vegetarian', icon: Drumstick, desc: 'All foods including meat' },
                    { value: 'non-veg-restricted', label: 'Non-Veg (Restricted Days)', icon: CalendarDays, desc: 'Non-veg, but not on certain days' },
                  ].map((option) => {
                    const active = formData.dietPreference === option.value;
                    return (
                      <OptionCard
                        key={option.value}
                        active={active}
                        icon={option.icon}
                        label={option.label}
                        desc={option.desc}
                        onClick={() =>
                          set({
                            dietPreference: option.value,
                            nonVegRestrictedDays: option.value !== 'non-veg-restricted' ? '' : formData.nonVegRestrictedDays,
                          })
                        }
                      />
                    );
                  })}
                </div>

                {formData.dietPreference === 'non-veg-restricted' && (
                  <div className="mt-4">
                    <p className="mb-2 text-sm text-gray-300">
                      Which days can you not eat non-veg? <span className="text-red-400">*</span>
                    </p>
                    <input
                      type="text"
                      enterKeyHint="done"
                      value={formData.nonVegRestrictedDays}
                      onChange={(e) => set({ nonVegRestrictedDays: e.target.value })}
                      className={inputCls}
                      placeholder="e.g. Tuesday, Thursday, festival days"
                      required
                    />
                  </div>
                )}
              </Field>
            </div>
          )}

          {/* Goals */}
          {currentStep === 'goals' && (
            <div className="space-y-5">
              <StepTitle title="Your Fitness Goals" subtitle="Select at least one goal." />

              <div className="space-y-2">
                {([
                  { key: 'goalLoseFat', label: 'Lose Body Fat', icon: Flame },
                  { key: 'goalRehabilitate', label: 'Rehabilitate an Injury', icon: Stethoscope },
                  { key: 'goalSportsTraining', label: 'Sports Specific Training', icon: Trophy },
                  { key: 'goalMuscleGain', label: 'Build Muscle (Hypertrophy)', icon: BicepsFlexed },
                ] as const).map((goal) => (
                  <OptionCard
                    key={goal.key}
                    active={formData[goal.key]}
                    icon={goal.icon}
                    label={goal.label}
                    onClick={() => set({ [goal.key]: !formData[goal.key] })}
                  />
                ))}
              </div>

              <Field label="Other goals or notes" optional>
                <textarea
                  value={formData.goalOther}
                  onChange={(e) => set({ goalOther: e.target.value })}
                  className={textareaCls}
                  rows={3}
                  placeholder="Anything else you'd like your coach to know"
                />
              </Field>

              <Field label="Any special condition for workout & diet that your coach must know?" optional>
                <textarea
                  value={formData.specialConditions || ''}
                  onChange={(e) => set({ specialConditions: e.target.value })}
                  className={textareaCls}
                  rows={4}
                  placeholder="e.g. knee injury, back pain, lactose intolerant, fasting days, any medical condition"
                />
              </Field>
            </div>
          )}
        </motion.div>

        {/* Navigation — pinned to the bottom on phones, inline on larger screens */}
        <div className="pa-actions sticky bottom-0 z-20 -mx-4 mt-4 border-t border-white/10 bg-brand-navy/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:static sm:mx-0 sm:mt-6 sm:border-0 sm:bg-transparent sm:px-0 sm:pb-10 sm:pt-0 sm:backdrop-blur-none">
          <div className="flex items-center gap-2 sm:gap-3">
            {isEditMode && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                aria-label="Cancel"
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 font-medium text-red-400 transition-colors hover:bg-red-500/20 sm:px-5"
              >
                <X size={20} />
                <span className="hidden sm:inline">Cancel</span>
              </button>
            )}
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentStepIndex === 0}
              aria-label="Previous step"
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-brand-navy-light px-3.5 font-medium text-white transition-colors hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5"
            >
              <ChevronLeft size={20} />
              <span className="hidden sm:inline">Previous</span>
            </button>

            {!isLastStep ? (
              <button
                type="button"
                onClick={handleNextWithValidation}
                className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-blue px-6 text-base font-semibold text-white shadow-[0_6px_20px_rgba(23,95,255,0.35)] transition-all active:scale-[0.99] sm:ml-auto sm:flex-none"
              >
                Continue
                <ChevronRight size={20} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitWithValidation}
                disabled={isSubmitting}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-6 text-base font-semibold text-white shadow-[0_6px_20px_rgba(34,197,94,0.3)] transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto sm:flex-none"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    {isEditMode ? 'Saving...' : 'Submitting...'}
                  </>
                ) : (
                  <>
                    <CheckCircle size={20} />
                    {submitButtonLabel || (isEditMode ? 'Save Changes' : 'Submit Assessment')}
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Mobile-first form primitives ────────────────────────────────────────
   Defined at module level (not inside the form) so React never remounts the
   inputs on a keystroke — that would drop focus and close the keyboard.
   text-base (16px) on inputs stops iOS Safari zooming in on focus. */

const inputCls =
  'w-full h-12 rounded-xl border border-white/10 bg-brand-navy px-4 text-base text-white placeholder:text-gray-500 transition-colors focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20';
const textareaCls =
  'w-full rounded-xl border border-white/10 bg-brand-navy px-4 py-3 text-base leading-relaxed text-white placeholder:text-gray-500 transition-colors focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20 resize-none';

function StepTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">{title}</h2>
      {subtitle && <p className="mt-1 text-sm leading-relaxed text-gray-400">{subtitle}</p>}
    </div>
  );
}

function Field({
  label,
  hint,
  required,
  optional,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[15px] font-medium leading-snug text-gray-200">
        {label}
        {required && <span className="whitespace-nowrap text-red-400">{"\u00a0"}*</span>}
        {optional && <span className="font-normal text-gray-500"> (optional)</span>}
      </p>
      {hint && <p className="mt-0.5 text-[13px] text-gray-500">{hint}</p>}
      <div className="mt-2.5">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
  className = '',
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-[48px] rounded-xl px-2.5 py-2 text-[15px] font-medium leading-tight transition-all active:scale-[0.97] ${
        active
          ? 'bg-brand-blue text-white shadow-[0_4px_14px_rgba(23,95,255,0.3)]'
          : 'border border-white/10 bg-brand-navy text-gray-300 hover:border-white/20'
      } ${className}`}
    >
      {children}
    </button>
  );
}

/** A Yes/No question. On phones the question sits on its own line above two
 *  full-width buttons; follow-up fields (children) open inside the same card. */
function YesNo({
  label,
  value,
  onChange,
  required,
  yesTone = 'neutral',
  children,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  required?: boolean;
  yesTone?: 'neutral' | 'risk';
  children?: React.ReactNode;
}) {
  const base = 'h-11 rounded-xl text-[15px] font-semibold transition-all active:scale-[0.97]';
  const idle = 'border border-white/10 bg-brand-navy text-gray-300';
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-brand-navy/50 p-4">
      <div className="sm:flex sm:items-center sm:justify-between sm:gap-6">
        <p className="text-[15px] leading-snug text-white">
          {label}
          {required && <span className="whitespace-nowrap text-red-400">{"\u00a0"}*</span>}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-0 sm:w-44 sm:shrink-0">
          <button
            type="button"
            aria-pressed={value}
            onClick={() => onChange(true)}
            className={`${base} ${value ? (yesTone === 'risk' ? 'bg-red-500 text-white' : 'bg-brand-blue text-white') : idle}`}
          >
            Yes
          </button>
          <button
            type="button"
            aria-pressed={!value}
            onClick={() => onChange(false)}
            className={`${base} ${!value ? 'bg-brand-blue text-white' : idle}`}
          >
            No
          </button>
        </div>
      </div>
      {children ? <div className="mt-3">{children}</div> : null}
    </div>
  );
}

/** 1–10 tap scale (replaces the range slider, which is fiddly on touch screens). */
function Scale({ value, onChange, low, high }: { value: string; onChange: (v: string) => void; low: string; high: string }) {
  return (
    <div>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={value === n}
            onClick={() => onChange(n)}
            className={`h-11 rounded-xl text-base font-semibold transition-all active:scale-[0.95] ${
              value === n ? 'bg-brand-blue text-white shadow-[0_4px_14px_rgba(23,95,255,0.3)]' : 'border border-white/10 bg-brand-navy text-gray-300'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-gray-500">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}

function OptionCard({
  active,
  icon: Icon,
  label,
  desc,
  onClick,
}: {
  active: boolean;
  icon: LucideIcon;
  label: string;
  desc?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-[56px] w-full items-center gap-3 rounded-xl border-2 p-3.5 text-left transition-all active:scale-[0.99] ${
        active ? 'border-brand-blue bg-brand-blue' : 'border-white/10 bg-brand-navy hover:border-white/20'
      }`}
    >
      <Icon className={`h-6 w-6 shrink-0 ${active ? 'text-white' : 'text-brand-blue'}`} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-tight text-white">{label}</p>
        {desc && <p className={`mt-0.5 text-xs ${active ? 'text-white/80' : 'text-gray-400'}`}>{desc}</p>}
      </div>
      {active && <CheckCircle className="shrink-0 text-white" size={20} />}
    </button>
  );
}
