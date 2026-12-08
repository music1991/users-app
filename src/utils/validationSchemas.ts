import * as yup from "yup";

// Los mensajes son claves de traduccion (ver src/i18n); los formularios los traducen al mostrarlos.

const safeText = (schema: yup.StringSchema) => 
  schema.matches(/^((?!<|>|script).)*$/, "validation.notAllowed");

const addressField = safeText(yup.string())
  .trim()
  .max(20, "validation.max20")
  .matches(/^[a-zA-Z0-9\s/-]+$/, "validation.allowedChars")
  .required("validation.required");

export const addressSchema = yup.object({
  street: addressField,
  city: addressField,
  country: addressField,
});

const studyField = safeText(yup.string())
  .trim()
  .max(30, "validation.max30")
  .matches(/^[a-zA-Z0-9\s/-]+$/, "validation.allowedChars")
  .required("validation.required");

export const studySchema = yup.object({
  title: studyField,
  institution: studyField,
  completionDate: safeText(yup.string()).required("validation.required"),
});

export const updateEmailSchema = yup.object({
  email: safeText(yup.string())
    .trim()
    .max(15, "validation.max15")
    .email("validation.invalidEmail")
    .matches(/@.*\.com$/, "validation.emailFormat")
    .required("validation.required"),
});

const passwordBase = safeText(yup.string())
  .min(4, "validation.min4")
  .max(10, "validation.max10")
  .matches(/^[a-zA-Z0-9]+$/, "validation.lettersAndNumbers")
  .required("validation.required");

export const passwordUpdateSchema = yup.object({
  currentPassword: yup.string().when("$needsCurrent", {
    is: true,
    then: (schema) => safeText(schema).required("validation.required"),
    otherwise: (schema) => schema.optional(),
  }),
  newPassword: passwordBase,
  confirmPassword: safeText(yup.string())
    .oneOf([yup.ref("newPassword")], "validation.passwordsMismatch")
    .required("validation.required"),
});

export const loginSchema = yup.object({
  email: safeText(yup.string())
    .trim()
    .email("validation.invalidEmail")
    .required("validation.required"),
  password: passwordBase,
});

export const registerSchema = yup.object({
  email: safeText(yup.string())
    .trim()
    .max(15, "validation.max15")
    .email("validation.invalidEmail")
    .matches(/@.*\.com$/, "validation.emailFormat")
    .required("validation.required"),
  password: passwordBase,
});