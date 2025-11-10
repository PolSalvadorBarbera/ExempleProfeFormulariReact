import React, { useState } from "react";

/**
 * FormulariRegistre
 *
 * - Tots els camps són obligatoris.
 * - Validacions:
 *    - nom, cognom, adreca -> no buits
 *    - data_naixement -> data vàlida i >= 18 anys
 *    - correu -> format bàsic de correu
 *    - telefon -> exactament 9 dígits numèrics
 */

/* ----------------------------- Funcions helpers ----------------------------- */

/**
 * validarCorreu
 * - Comprova un format bàsic d'email amb regexp.
 * - No pretén cobrir absolutament tots els casos RFC, però és suficient per UX.
 */
const validarCorreu = (correu) =>
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(correu);

/**
 * validarTelefon
 * - Només permet 9 dígits seguit (per exemple: 612345678).
 * - Rebutja espais, guions o prefixos. Si vols acceptar formats amb +34 o guions,
 *   adaptem la regexp.
 */
const validarTelefon = (telefon) => /^\d{9}$/.test(telefon);

/**
 * esMajorDAdat
 * - Rep una cadena de data (input[type="date"] retorna "YYYY-MM-DD")
 * - Retorna true si la persona té 18 anys o més a la data d'avui.
 */
const esMajorDAdat = (dataNaixement) => {
  if (!dataNaixement) return false;

  // Convertim la data de naixement a objecte Date.
  // input date normalment és "YYYY-MM-DD" -> new Date() tracta això com UTC;
  // per evitar problemes de zona horària, fem split i creem Date amb components.
  const [any, mes, dia] = dataNaixement.split("-").map(Number);
  const dataNaix = new Date(any, mes - 1, dia);

  // Data actual (sense hora) per comparar exactament dies.
  const avui = new Date();
  const avuiUTC = new Date(avui.getFullYear(), avui.getMonth(), avui.getDate());

  // Calculem la data límit (fa 18 anys)
  const majorDedad = new Date(
    avuiUTC.getFullYear() - 18,
    avuiUTC.getMonth(),
    avuiUTC.getDate()
  );

  // Si la data de naixement és anterior o igual a la data límit, és major d'edat
  return dataNaix <= majorDedad;
};

/* ----------------------------- Component principal ----------------------------- */

const FormulariRegistre = () => {
  /* ---------- Estat del formulari (valors dels inputs) ---------- */
  const [formData, setFormData] = useState({
    nom: "",
    cognom: "",
    data_naixement: "",
    correu: "",
    telefon: "",
    adreca: "",
  });

  /**
   * errors:
   * - objecte on cada clau (nom, cognom, ...) pot contenir un missatge d'error (string)
   * - si no hi ha error per un camp, la clau no existeix o val null/undefined
   */
  const [errors, setErrors] = useState({});

  /**
   * submitMessage:
   * - null | { type: 'success'|'error', text: string }
   * - serveix per mostrar un resum global (no és l'única forma d'avisar: els errors específics apareixen sota cada input)
   */
  const [submitMessage, setSubmitMessage] = useState(null);

  /* -------------------- Funció per validar un sol camp -------------------- */

  /**
   * validateField
   * - Rep el nom del camp i el seu valor i torna (i actualitza) l'error per aquell camp.
   * - Això ens permet validar en "temps real" mentre l'usuari escriu (opcional).
   */
  const validateField = (name, value) => {
    let message = "";

    switch (name) {
      case "nom":
        if (!value.trim()) message = "El camp Nom és obligatori.";
        break;

      case "cognom":
        if (!value.trim()) message = "El camp Cognom és obligatori.";
        break;

      case "data_naixement":
        if (!value) {
          message = "La Data de Naixement és obligatòria.";
        } else if (!esMajorDAdat(value)) {
          message = "Has de ser major d’edat (18 anys mínim).";
        }
        break;

      case "correu":
        if (!value.trim()) {
          message = "El Correu és obligatori.";
        } else if (!validarCorreu(value.trim())) {
          message = "El correu electrònic no és vàlid.";
        }
        break;

      case "telefon":
        if (!value.trim()) {
          message = "El Telèfon és obligatori.";
        } else if (!validarTelefon(value.trim())) {
          message = "El número de telèfon no és correcte (ha de tenir 9 dígits).";
        }
        break;

      case "adreca":
        if (!value.trim()) message = "L'Adreça és obligatòria.";
        break;

      default:
        break;
    }

    // Actualitzem l'estat d'errors per al camp específic:
    setErrors((prev) => {
      // si no hi ha missatge, borrem la clau; si hi ha missatge, l'afegim/actualitzem
      if (!message) {
        const { [name]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [name]: message };
    });

    // també retornem el missatge per si volem usar-lo immediatament
    return message;
  };

  /* -------------------- Funció per validar tot el formulari -------------------- */

  /**
   * handleValidation
   * - Recorre tots els camps, valida i construeix l'objecte d'errors.
   * - Retorna true si tot és vàlid (errors buits), false si hi ha algun error.
   */
  const handleValidation = () => {
    const newErrors = {};

    // Nom
    if (!formData.nom.trim()) newErrors.nom = "El camp Nom és obligatori.";

    // Cognom
    if (!formData.cognom.trim()) newErrors.cognom = "El camp Cognom és obligatori.";

    // Data de naixement: obligatòria + major d'edat
    if (!formData.data_naixement) {
      newErrors.data_naixement = "La Data de Naixement és obligatòria.";
    } else if (!esMajorDAdat(formData.data_naixement)) {
      newErrors.data_naixement = "Has de ser major d’edat (18 anys mínim).";
    }

    // Correu: obligatori + format
    if (!formData.correu.trim()) {
      newErrors.correu = "El Correu és obligatori.";
    } else if (!validarCorreu(formData.correu.trim())) {
      newErrors.correu = "El correu electrònic no és vàlid.";
    }

    // Telèfon: obligatori + 9 dígits
    if (!formData.telefon.trim()) {
      newErrors.telefon = "El Telèfon és obligatori.";
    } else if (!validarTelefon(formData.telefon.trim())) {
      newErrors.telefon = "El número de telèfon no és correcte (ha de tenir 9 dígits).";
    }

    // Adreça: obligatòria
    if (!formData.adreca.trim()) newErrors.adreca = "L'Adreça és obligatòria.";

    // Actualitzem l'estat d'errors amb tots els errors trobats
    setErrors(newErrors);

    // Retornem si tot està bé
    return Object.keys(newErrors).length === 0;
  };

  /* -------------------- Handler per maneig i canvi d'input -------------------- */

  /**
   * handleChange
   * - Actualitza formData per camp
   * - Valida el camp en concret (validateField) per a feedback instantani
   * - Neteja submitMessage perquè l'usuari vegi l'error actualitzat
   */
  const handleChange = (e) => {
    const { name, value } = e.target; //e.target és l'input que ha canviat

    // Actualitzem el valor del formulari
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Validem només el camp actual (això fa que l'error desaparegui en corregir)
    validateField(name, value);

    // Netejem l'submitMessage global quan l'usuari edita
    setSubmitMessage(null);
  };

  /* -------------------- Handler per submit del formulari -------------------- */

  /**
   * handleSubmit
   * - Prevent default (no submit nadiu)
   * - Executa la validació completa (handleValidation)
   * - Si és vàlid envia/mostra missatge d'èxit; si no, mostra un resum d'error
   */
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validem TOT el formulari amb la nostra funció (no usem checkValidity ni required natiu)
    const valid = handleValidation();

    if (valid) {
      // Acció quan tot és correcte: aquí normalment faríem fetch/axios per enviar al servidor
      console.log("Formulari VÀLID: ", formData);

      // Missatge d'èxit
      setSubmitMessage({
        type: "success",
        text: "Registre completat amb èxit!",
      });

      // (Opcional) Reiniciem el formulari si vols:
      // setFormData({ nom: '', cognom: '', data_naixement: '', correu: '', telefon: '', adreca: ''});
      // setErrors({});
    } else {
      // Si hi ha errors, mostrem un missatge resum (els errors específics estan sota cada input)
      setSubmitMessage({
        type: "error",
        text: "Hi ha errors en el formulari. Revisa els camps marcats en vermell.",
      });
    }
  };

  /* -------------------- Render d'un input reutilitzable -------------------- */

  /**
   * renderInput
   * - id: nom del camp (i name)
   * - label: text de l'etiqueta
   * - type: tipus d'input ('text','date','email','tel', ...)
   *
   * Important: no posem `required` ni `pattern` HTML5 perquè gestionem la validació amb React.
   */
  const renderInput = (id, label, type = "text") => (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700 mb-1">
        {label}
      </label>

      {/* input controlat */}
      <input
        type={type}
        id={id}
        name={id}
        value={formData[id]}
        onChange={handleChange}
        className={`w-full px-4 py-2 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-4 ${
          errors[id]
            ? "border-red-500 focus:ring-red-100"
            : "border-gray-300 focus:ring-blue-100 focus:border-blue-500"
        }`}
        // autoComplete per millorar UX
        autoComplete={id === "correu" ? "email" : id === "telefon" ? "tel" : "off"}
      />

      {/* Missatge d'error específic per camp */}
      {errors[id] && (
        <span className="text-xs font-medium text-red-600 mt-1 block">{errors[id]}</span>
      )}
    </div>
  );

  /* -------------------- JSX del component -------------------- */

  return (
    // Contenidor principal amb estil Tailwind (ajusta segons el teu projecte)
    <div className="min-h-screen bg-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg mx-auto bg-white p-6 rounded-xl shadow-2xl transition-all duration-300">
        {/* Títol */}
        <h2 className="text-3xl font-extrabold mb-6 text-center text-gray-800 border-b-2 pb-2 border-blue-500">
          Formulari de Registre
        </h2>

        {/* Missatge global d'èxit/error (resum) */}
        {submitMessage && (
          <div
            className={`p-3 mb-4 rounded-lg text-center font-medium ${
              submitMessage.type === "success"
                ? "bg-green-100 text-green-700 border border-green-300"
                : "bg-red-100 text-red-700 border border-red-300"
            }`}
          >
            {submitMessage.text}
          </div>
        )}

        {/* Formulari: IMPORTANT -> noValidate per desactivar la validació HTML5 nativa */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Inputs reutilitzables */}
          {renderInput("nom", "Nom")}
          {renderInput("cognom", "Cognom")}
          {renderInput("data_naixement", "Data de Naixement", "date")}
          {renderInput("correu", "Correu Electrònic", "email")}
          {renderInput("telefon", "Telèfon", "tel")}
          {renderInput("adreca", "Adreça")}

          {/* Botó d'enviament */}
          <div className="pt-4">
            <button
              type="submit"
              className="w-full px-6 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 transition duration-300 transform hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-blue-200"
            >
              Enviar Dades
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormulariRegistre;