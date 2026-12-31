export interface CheckQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly urgent?: boolean;
}

export interface CheckEvaluation {
  yesCount: number;
  hasUrgentYes: boolean;
  level: "none" | "consider_support" | "seek_urgent_help";
}

/**
 * [PLACEHOLDER — NOT CLINICALLY APPROVED] (OQ-11)
 * Awaiting sign-off from qualified doctors before launch.
 */
export const ANAEMIA_CHECK_QUESTIONS: readonly CheckQuestion[] = [
  {
    id: "anaemia_fatigue",
    prompt: "[PLACEHOLDER] Do you feel unusually tired or weak most days, even after sleeping?",
  },
  {
    id: "anaemia_dizzy",
    prompt: "[PLACEHOLDER] Do you feel dizzy, lightheaded, or short of breath during normal walking or stairs?",
  },
  {
    id: "anaemia_pale",
    prompt: "[PLACEHOLDER] Have you noticed paler-than-usual lips, inner eyelids, or nails?",
  },
  {
    id: "anaemia_heavy",
    prompt: "[PLACEHOLDER] Are your periods very heavy (soaking through protection every 1–2 hours or lasting over 7 days)?",
    urgent: true,
  },
  {
    id: "anaemia_chest",
    prompt: "[PLACEHOLDER] Do you have chest pain, fainting, or a very fast heartbeat at rest?",
    urgent: true,
  },
] as const;

/**
 * [PLACEHOLDER — NOT EXPERT APPROVED] (OQ-11)
 * CRITICAL: Answers MUST NEVER be stored anywhere — not even encrypted.
 */
export const ABUSE_CHECK_QUESTIONS: readonly CheckQuestion[] = [
  {
    id: "abuse_fear",
    prompt: "[PLACEHOLDER] Does someone make you feel afraid, trapped, or unsafe at home, school, or work?",
    urgent: true,
  },
  {
    id: "abuse_harm",
    prompt: "[PLACEHOLDER] Has anyone hurt you physically, or threatened to hurt you or someone you love?",
    urgent: true,
  },
  {
    id: "abuse_control",
    prompt: "[PLACEHOLDER] Does someone control who you can talk to, check your phone without consent, or stop you from going to school?",
  },
  {
    id: "abuse_pressure",
    prompt: "[PLACEHOLDER] Is anyone pressuring you to do something sexual, marry against your wishes, or send private photos?",
    urgent: true,
  },
  {
    id: "abuse_online",
    prompt: "[PLACEHOLDER] Is someone blackmailing, harassing, or threatening to share photos or messages about you online?",
    urgent: true,
  },
] as const;

export function evaluateCheck(
  questions: readonly CheckQuestion[],
  answers: Readonly<Record<string, boolean>>,
): CheckEvaluation {
  let yesCount = 0;
  let hasUrgentYes = false;

  for (const q of questions) {
    if (answers[q.id] === true) {
      yesCount += 1;
      if (q.urgent) {
        hasUrgentYes = true;
      }
    }
  }

  if (hasUrgentYes) {
    return { yesCount, hasUrgentYes, level: "seek_urgent_help" };
  }
  if (yesCount >= 2) {
    return { yesCount, hasUrgentYes, level: "consider_support" };
  }
  return { yesCount, hasUrgentYes, level: "none" };
}

/**
 * [PLACEHOLDER — NOT CLINICALLY APPROVED]
 * General menstrual hygiene & infection awareness questions. Memory only.
 */
export const HYGIENE_CHECK_QUESTIONS: readonly CheckQuestion[] = [
  {
    id: "hyg_itching",
    prompt: "[PLACEHOLDER] Do you have persistent itching, burning, or soreness in the genital area?",
  },
  {
    id: "hyg_odour",
    prompt: "[PLACEHOLDER] Have you noticed unusual green, yellow, or foul-smelling discharge?",
  },
  {
    id: "hyg_pain_urine",
    prompt: "[PLACEHOLDER] Do you feel pain or burning when passing urine?",
    urgent: true,
  },
  {
    id: "hyg_fever",
    prompt: "[PLACEHOLDER] Do you have fever, chills, or lower belly pain along with unusual discharge?",
    urgent: true,
  },
  {
    id: "hyg_pad_change",
    prompt: "[PLACEHOLDER] Are you often unable to change pads/cloth every 4–6 hours or dry reusable cloth in sunlight?",
  },
] as const;

/**
 * [PLACEHOLDER — NOT CLINICALLY APPROVED]
 * Stress, sleep, and emotional wellbeing self-check. Memory only.
 */
export const MOOD_CHECK_QUESTIONS: readonly CheckQuestion[] = [
  {
    id: "mood_sleep",
    prompt: "[PLACEHOLDER] Have you had trouble falling asleep or sleeping peacefully most nights this week?",
  },
  {
    id: "mood_overwhelmed",
    prompt: "[PLACEHOLDER] Do you feel constant worry, nervousness, or pressure that is hard to calm down?",
  },
  {
    id: "mood_lonely",
    prompt: "[PLACEHOLDER] Have you felt lonely, hopeless, or disconnected from people you normally enjoy?",
  },
  {
    id: "mood_unsafe",
    prompt: "[PLACEHOLDER] Have you had thoughts of hurting yourself or feeling like you cannot go on?",
    urgent: true,
  },
] as const;

/**
 * [PLACEHOLDER — NOT CLINICALLY APPROVED]
 * Everyday iron, water, and energy self-check. Memory only.
 */
export const NUTRITION_CHECK_QUESTIONS: readonly CheckQuestion[] = [
  {
    id: "nut_skip_meals",
    prompt: "[PLACEHOLDER] Do you often skip breakfast or go many hours without eating?",
  },
  {
    id: "nut_iron",
    prompt: "[PLACEHOLDER] Do you rarely eat iron-rich foods (like spinach/saag, lentils/dal, chickpeas, dates, eggs, or beans)?",
  },
  {
    id: "nut_water",
    prompt: "[PLACEHOLDER] Do you drink fewer than 6–8 glasses of clean water on most days?",
  },
  {
    id: "nut_weak",
    prompt: "[PLACEHOLDER] Do you feel shaky, weak, or get headaches when you haven't eaten?",
  },
] as const;
