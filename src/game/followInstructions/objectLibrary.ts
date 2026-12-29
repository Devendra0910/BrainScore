import { ANIMAL_COLLECTION } from "../memorySafari/animals";
import type { GameObject, Localized } from "./types";

/** Reuses Q1 Memory Safari's 30-animal library (spec section 7, Category A)
 * — only the ids/icons are reused; names are relocalised here for en/hi/mr. */
export const ANIMAL_IDS: string[] = ANIMAL_COLLECTION.map((a) => a.id);

export const ANIMAL_NAMES: Record<string, Localized> = {
  elephant: { en: "elephant", hi: "हाथी", mr: "हत्ती" },
  lion: { en: "lion", hi: "शेर", mr: "सिंह" },
  giraffe: { en: "giraffe", hi: "जिराफ़", mr: "जिराफ" },
  zebra: { en: "zebra", hi: "ज़ेब्रा", mr: "झेब्रा" },
  panda: { en: "panda", hi: "पांडा", mr: "पांडा" },
  penguin: { en: "penguin", hi: "पेंगुइन", mr: "पेंग्विन" },
  owl: { en: "owl", hi: "उल्लू", mr: "घुबड" },
  fox: { en: "fox", hi: "लोमड़ी", mr: "कोल्हा" },
  rabbit: { en: "rabbit", hi: "खरगोश", mr: "ससा" },
  turtle: { en: "turtle", hi: "कछुआ", mr: "कासव" },
  octopus: { en: "octopus", hi: "ऑक्टोपस", mr: "ऑक्टोपस" },
  flamingo: { en: "flamingo", hi: "फ्लेमिंगो", mr: "फ्लेमिंगो" },
  koala: { en: "koala", hi: "कोआला", mr: "कोआला" },
  hedgehog: { en: "hedgehog", hi: "हेजहॉग", mr: "हेजहॉग" },
  dolphin: { en: "dolphin", hi: "डॉल्फ़िन", mr: "डॉल्फिन" },
  frog: { en: "frog", hi: "मेंढक", mr: "बेडूक" },
  monkey: { en: "monkey", hi: "बंदर", mr: "माकड" },
  peacock: { en: "peacock", hi: "मोर", mr: "मोर" },
  sloth: { en: "sloth", hi: "स्लॉथ", mr: "स्लॉथ" },
  whale: { en: "whale", hi: "व्हेल", mr: "व्हेल" },
  tiger: { en: "tiger", hi: "बाघ", mr: "वाघ" },
  bear: { en: "bear", hi: "भालू", mr: "अस्वल" },
  cow: { en: "cow", hi: "गाय", mr: "गाय" },
  pig: { en: "pig", hi: "सुअर", mr: "डुक्कर" },
  dog: { en: "dog", hi: "कुत्ता", mr: "कुत्रा" },
  cat: { en: "cat", hi: "बिल्ली", mr: "मांजर" },
  horse: { en: "horse", hi: "घोड़ा", mr: "घोडा" },
  sheep: { en: "sheep", hi: "भेड़", mr: "मेंढी" },
  crocodile: { en: "crocodile", hi: "मगरमच्छ", mr: "मगर" },
  squirrel: { en: "squirrel", hi: "गिलहरी", mr: "खार" },
};

/** Reuses a fixed-appearance subset of Q2 Toy Hunt's 121-toy library (spec
 * section 7, Category B) for levels that need a generic, non-colour-
 * configurable "toy" object. `toyId` is the underlying Q2 asset id. */
export interface ToyRef {
  id: string;
  toyId: string;
  name: Localized;
}

export const TOY_REFS: ToyRef[] = [
  { id: "teddy_bear", toyId: "toy_023", name: { en: "teddy bear", hi: "टेडी बियर", mr: "टेडी बेअर" } },
  { id: "robot", toyId: "toy_024", name: { en: "robot", hi: "रोबोट", mr: "रोबोट" } },
  { id: "doll", toyId: "toy_025", name: { en: "doll", hi: "गुड़िया", mr: "बाहुली" } },
  { id: "kite", toyId: "toy_029", name: { en: "kite", hi: "पतंग", mr: "पतंग" } },
  { id: "train", toyId: "toy_030", name: { en: "train", hi: "ट्रेन", mr: "ट्रेन" } },
  { id: "drum", toyId: "toy_056", name: { en: "drum", hi: "ढोल", mr: "ढोल" } },
  { id: "block", toyId: "toy_069", name: { en: "block", hi: "ब्लॉक", mr: "ठोकळा" } },
  { id: "airplane", toyId: "toy_012", name: { en: "airplane", hi: "हवाई जहाज़", mr: "विमान" } },
];

export const TOY_REF_BY_ID: Record<string, ToyRef> = TOY_REFS.reduce(
  (acc, t) => {
    acc[t.id] = t;
    return acc;
  },
  {} as Record<string, ToyRef>,
);

export interface FruitRef {
  id: string;
  name: Localized;
}

/** Spec section 7, Category C — new custom icon set (no existing BrainScore
 * asset library covers fruits/vegetables). */
export const FRUIT_REFS: FruitRef[] = [
  { id: "apple", name: { en: "apple", hi: "सेब", mr: "सफरचंद" } },
  { id: "banana", name: { en: "banana", hi: "केला", mr: "केळी" } },
  { id: "mango", name: { en: "mango", hi: "आम", mr: "आंबा" } },
  { id: "orange", name: { en: "orange", hi: "संतरा", mr: "संत्रं" } },
  { id: "grapes", name: { en: "grapes", hi: "अंगूर", mr: "द्राक्षे" } },
  { id: "watermelon", name: { en: "watermelon", hi: "तरबूज़", mr: "कलिंगड" } },
  { id: "strawberry", name: { en: "strawberry", hi: "स्ट्रॉबेरी", mr: "स्ट्रॉबेरी" } },
  { id: "pineapple", name: { en: "pineapple", hi: "अनानास", mr: "अननस" } },
  { id: "carrot", name: { en: "carrot", hi: "गाजर", mr: "गाजर" } },
  { id: "tomato", name: { en: "tomato", hi: "टमाटर", mr: "टोमॅटो" } },
  { id: "cucumber", name: { en: "cucumber", hi: "खीरा", mr: "काकडी" } },
  { id: "potato", name: { en: "potato", hi: "आलू", mr: "बटाटा" } },
];

export const FRUIT_REF_BY_ID: Record<string, FruitRef> = FRUIT_REFS.reduce(
  (acc, f) => {
    acc[f.id] = f;
    return acc;
  },
  {} as Record<string, FruitRef>,
);

export const SHAPE_NAMES: Record<string, Localized> = {
  circle: { en: "circle", hi: "वृत्त", mr: "वर्तुळ" },
  square: { en: "square", hi: "वर्ग", mr: "चौरस" },
  triangle: { en: "triangle", hi: "त्रिकोण", mr: "त्रिकोण" },
  rectangle: { en: "rectangle", hi: "आयत", mr: "आयत" },
  star: { en: "star", hi: "तारा", mr: "तारा" },
  diamond: { en: "diamond", hi: "हीरा", mr: "हिरा" },
};

export const BALL_NAME: Localized = { en: "ball", hi: "गेंद", mr: "चेंडू" };
export const CAR_NAME: Localized = { en: "car", hi: "कार", mr: "गाडी" };

export const COLOUR_NAMES: Record<string, Localized> = {
  red: { en: "red", hi: "लाल", mr: "लाल" },
  blue: { en: "blue", hi: "नीला", mr: "निळा" },
  yellow: { en: "yellow", hi: "पीला", mr: "पिवळा" },
  green: { en: "green", hi: "हरा", mr: "हिरवा" },
};

export const SIZE_NAMES: Record<string, Localized> = {
  small: { en: "small", hi: "छोटा", mr: "लहान" },
  medium: { en: "medium", hi: "मध्यम", mr: "मध्यम" },
  large: { en: "large", hi: "बड़ा", mr: "मोठा" },
};

/** "biggest"/"smallest" superlatives, used only by level 3's instruction. */
export const SUPERLATIVE_NAMES: Record<"small" | "large", Localized> = {
  small: { en: "smallest", hi: "सबसे छोटी", mr: "सगळ्यात लहान" },
  large: { en: "biggest", hi: "सबसे बड़ी", mr: "सगळ्यात मोठी" },
};

export const SPATIAL_REF_NAMES: Record<string, Localized> = {
  table: { en: "table", hi: "मेज़", mr: "टेबल" },
  chair: { en: "chair", hi: "कुर्सी", mr: "खुर्ची" },
  box: { en: "box", hi: "डिब्बा", mr: "खोका" },
  basket: { en: "basket", hi: "टोकरी", mr: "टोपली" },
  shelf: { en: "shelf", hi: "शेल्फ़", mr: "कपाट" },
  bed: { en: "bed", hi: "बिस्तर", mr: "बेड" },
  cupboard: { en: "cupboard", hi: "अलमारी", mr: "कपाट" },
  bag: { en: "bag", hi: "बैग", mr: "पिशवी" },
};

/** The bare noun for any object, independent of its colour/size attributes
 * (those are composed on top by each level's instruction template). */
export function bareObjectName(object: GameObject): Localized {
  switch (object.kind) {
    case "animal":
      return ANIMAL_NAMES[object.refId] ?? { en: object.refId, hi: object.refId, mr: object.refId };
    case "toy":
      return TOY_REF_BY_ID[object.refId].name;
    case "fruit":
      return FRUIT_REF_BY_ID[object.refId].name;
    case "shape":
      return SHAPE_NAMES[object.shape ?? "circle"];
    case "ball":
      return BALL_NAME;
    case "car":
      return CAR_NAME;
  }
}
