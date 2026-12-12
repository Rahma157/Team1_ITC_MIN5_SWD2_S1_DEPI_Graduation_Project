import common from "./common.js";
import publicPages from "./public.js";
import patient from "./patient.js";
import doctor from "./doctor.js";
import admin from "./admin.js";

const files = [common, publicPages, patient, doctor, admin];

export const dictionary = {
  ar: Object.assign({}, ...files.map((f) => f.ar)),
  en: Object.assign({}, ...files.map((f) => f.en)),
};
