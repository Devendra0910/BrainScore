import type { QuestionnaireItem } from "./types";

/**
 * Sample Part A item bank — 30 items, 5 per domain, in presentation order.
 * These are illustrative placeholder items written for this prototype, not
 * drawn from or validated against any published clinical instrument. Every
 * item is phrased as a typical/expected behaviour so scoring stays simple:
 * "Not true" (0) / "Somewhat true" (1) / "Very true" (2), higher = more
 * often observed.
 */
export const QUESTIONNAIRE_ITEMS: QuestionnaireItem[] = [
  // Communication and Language
  { id: "cl1", domain: "communication_language", text: "My child uses words, phrases, or gestures to express what they want or need." },
  { id: "cl2", domain: "communication_language", text: "My child responds when I call their name." },
  { id: "cl3", domain: "communication_language", text: "My child can follow simple two-step instructions (e.g. \"pick up your toy and put it in the box\")." },
  { id: "cl4", domain: "communication_language", text: "My child asks questions about things they're curious about." },
  { id: "cl5", domain: "communication_language", text: "My child can tell me about something that happened during their day." },

  // Social Interaction
  { id: "si1", domain: "social_interaction", text: "My child makes eye contact when talking or listening to others." },
  { id: "si2", domain: "social_interaction", text: "My child enjoys playing with other children." },
  { id: "si3", domain: "social_interaction", text: "My child shows interest in what other people are feeling." },
  { id: "si4", domain: "social_interaction", text: "My child shares toys or takes turns with others, at least some of the time." },
  { id: "si5", domain: "social_interaction", text: "My child smiles or reacts when someone smiles at them." },

  // Emotional Regulation
  { id: "er1", domain: "emotional_regulation", text: "My child can calm down, with some help, after being upset." },
  { id: "er2", domain: "emotional_regulation", text: "My child can show me (in words or actions) when they are happy, sad, or angry." },
  { id: "er3", domain: "emotional_regulation", text: "My child recovers from a tantrum or meltdown within a reasonable time." },
  { id: "er4", domain: "emotional_regulation", text: "My child can handle small disappointments without extreme distress." },
  { id: "er5", domain: "emotional_regulation", text: "My child seeks comfort from a parent or caregiver when upset." },

  // Sensory Processing
  { id: "sp1", domain: "sensory_processing", text: "My child is comfortable with everyday sounds (vacuum, traffic, crowds)." },
  { id: "sp2", domain: "sensory_processing", text: "My child is comfortable with different textures of food or clothing." },
  { id: "sp3", domain: "sensory_processing", text: "My child does not seem overly bothered by bright lights or strong smells." },
  { id: "sp4", domain: "sensory_processing", text: "My child enjoys or tolerates being touched or hugged by familiar people." },
  { id: "sp5", domain: "sensory_processing", text: "My child can stay in a busy or noisy place (like a mall) without becoming very distressed." },

  // Behavioural Flexibility
  { id: "bf1", domain: "behavioural_flexibility", text: "My child can adjust to small changes in their daily routine." },
  { id: "bf2", domain: "behavioural_flexibility", text: "My child can move from one activity to another without major difficulty." },
  { id: "bf3", domain: "behavioural_flexibility", text: "My child is willing to try new foods, places, or activities sometimes." },
  { id: "bf4", domain: "behavioural_flexibility", text: "My child doesn't need everything to happen in exactly the same order every time." },
  { id: "bf5", domain: "behavioural_flexibility", text: "My child can accept \"no\" or a change of plans without prolonged distress." },

  // Daily Living Skills
  { id: "dl1", domain: "daily_living_skills", text: "My child can feed themselves with some independence (age-appropriate)." },
  { id: "dl2", domain: "daily_living_skills", text: "My child helps with dressing or undressing." },
  { id: "dl3", domain: "daily_living_skills", text: "My child follows basic hygiene routines (washing hands, brushing teeth) with guidance." },
  { id: "dl4", domain: "daily_living_skills", text: "My child can put away toys or belongings when asked." },
  { id: "dl5", domain: "daily_living_skills", text: "My child communicates their basic needs (hungry, tired, bathroom)." },
];
