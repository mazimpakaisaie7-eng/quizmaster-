
/* =========================================================
   🇷🇼 QUIZ MASTER — COMPLETE QUIZ ENGINE
   Version: 5.3.0

   Compatible with the existing index.html
   Questions file: ./questions.json

   Category: road safety only
   Languages: English, Kinyarwanda, French

   Features:
   - Robust JSON loading and validation
   - Required question IDs
   - Duplicate ID and repeated-question detection
   - English, Kinyarwanda and complete French question/options where translations are available
   - Randomized questions and options
   - 10 questions per round (or fewer if fewer remain)
   - No repeated questions within a cycle
   - Road-safety progress tracking
   - Traffic timer: 60 seconds
   - Road-safety timer: 60 seconds
   - 10 points per correct answer
   - 70% pass mark
   - Saved and restorable quiz sessions
   - Review answers
   - Retry and next round
   - Best score and total score
   - Safe localStorage handling
   ========================================================= */

(() => {
  "use strict";

  /* =====================================================
     1. CONFIGURATION
  ===================================================== */

  const CONFIG = Object.freeze({
    QUESTIONS_FILE: "./questions.json",
    QUESTIONS_PER_ROUND: 10,
    TRAFFIC_TIME: 60,
    POINTS_PER_CORRECT: 10,
    PASS_PERCENTAGE: 70,
    SESSION_VERSION: 5,

    STORAGE: {
      LANGUAGE: "quizmasterLanguage",
      MODE: "quizmasterMode",
      PROGRESS: "quizmasterProgress",
      SESSION: "quizmasterCurrentSession",
      USED: "quizmasterUsedQuestionIds",
      COMPLETED: "quizmasterCompletedRounds",
      REVIEW: "quizmasterReviewAnswers",
      BEST: "quizmasterBestScore",
      TOTAL: "quizmasterTotalScore",
      MUSIC: "quizmasterMusicEnabled"
    }
  });

  const LETTERS = ["A", "B", "C", "D"];
  const CATEGORIES = ["traffic"];

  const state = {
    language: "en",
    mode: "traffic",
    setupConfirmed: false,

    questions: [],
    loaded: false,
    loading: false,

    currentRound: 1,
    currentQuestions: [],
    currentQuestionIndex: 0,
    selectedOption: null,
    answers: [],

    score: 0,
    correctAnswers: 0,
    timer: 0,
    timerInterval: null,

    submitted: false,
    roundFinished: false,

    progress: createEmptyProgress(),

    latestReview: {
      traffic: []
    },

    diagnostics: {
      total: 0,
      valid: 0,
      invalid: 0,
      duplicates: 0,
      repeatedTextCount: 0,
      traffic: 0,
      errors: []
    }
  };

  /* =====================================================
     2. DOM HELPERS
  ===================================================== */

  const $ = id => document.getElementById(id);

  function setText(id, value) {
    const element = $(id);
    if (element) {
      element.textContent = String(value ?? "");
    }
  }

  function showElement(id, display = "block") {
    const element = $(id);
    if (!element) return;

    element.hidden = false;
    element.style.display = display;
  }

  function hideElement(id) {
    const element = $(id);
    if (!element) return;

    element.hidden = true;
    element.style.display = "none";
  }

  function setDisabled(id, disabled) {
    const element = $(id);
    if (element) element.disabled = Boolean(disabled);
  }

  function safeNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  function showError(message) {
    const element = $("setupError");

    if (element) {
      element.textContent = String(message || "");
      element.dataset.type = "error";
    }
  }

  function clearError() {
    const element = $("setupError");

    if (element) {
      element.textContent = "";
      element.dataset.type = "";
    }
  }

  function showMessage(message) {
    setText("homeMessage", message);
  }

  function getText(english, kinyarwanda, french) {
    if (state.language === "rw") return kinyarwanda || english || french || "";
    if (state.language === "fr") return french || english || kinyarwanda || "";
    return english || kinyarwanda || french || "";
  }

  function isValidCategory(value) {
    return CATEGORIES.includes(value);
  }

  function normalizeQuestionText(value) {
    return String(value || "")
      .toLocaleLowerCase()
      .normalize("NFC")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  }

  /* =====================================================
     3. LOCAL STORAGE
  ===================================================== */

  function storageGet(key, fallback = null) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) {
      console.warn("Storage read failed:", error);
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, String(value));
      return true;
    } catch (error) {
      console.warn("Storage save failed:", error);
      return false;
    }
  }

  function storageRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.warn("Storage removal failed:", error);
    }
  }

  function readJSON(key, fallback) {
    try {
      const value = storageGet(key, null);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      console.warn("Invalid saved JSON:", key, error);
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      return storageSet(key, JSON.stringify(value));
    } catch (error) {
      console.warn("Could not serialize saved data:", key, error);
      return false;
    }
  }

  /* =====================================================
     4. LANGUAGE AND CATEGORY
  ===================================================== */

  function normalizeLanguage(value) {
    const language = String(value || "").toLowerCase().trim();
    return ["en", "rw", "fr"].includes(language) ? language : "en";
  }

  function normalizeMode(value) {
    const mode = String(value || "").toLowerCase().trim().replace(/[\s_-]+/g, "");
    // This release is exclusively about road rules and road safety.
    // Older saved preferences are safely migrated to the single supported category.
    return "traffic";
  }

  function getCategoryName(category = state.mode) {
    if (state.language === "rw") return "Amategeko y'umuhanda";
    if (state.language === "fr") return "Sécurité routière";
    return "Road Safety";
  }

  /* =====================================================
     5. PROGRESS
  ===================================================== */

  function createEmptyProgress() {
    return {
      traffic: {
        completedRounds: [],
        bestScore: 0,
        totalScore: 0,
        usedQuestionIds: []
      }
    };
  }

  function normalizeSavedProgress(raw) {
    const result = createEmptyProgress();

    if (!raw || typeof raw !== "object") return result;

    CATEGORIES.forEach(category => {
      const source = raw[category];

      if (!source || typeof source !== "object") return;

      result[category].completedRounds =
        Array.isArray(source.completedRounds)
          ? [...new Set(
              source.completedRounds
                .map(Number)
                .filter(n => Number.isInteger(n) && n > 0)
            )]
          : [];

      result[category].bestScore = Math.max(
        0,
        safeNumber(source.bestScore)
      );

      result[category].totalScore = Math.max(
        0,
        safeNumber(source.totalScore)
      );

      result[category].usedQuestionIds =
        Array.isArray(source.usedQuestionIds)
          ? [...new Set(
              source.usedQuestionIds
                .filter(id => typeof id === "string")
            )]
          : [];
    });

    return result;
  }

  function loadSavedState() {
    state.language = normalizeLanguage(
      storageGet(CONFIG.STORAGE.LANGUAGE, "en")
    );

    state.mode = "traffic";

    state.progress = normalizeSavedProgress(
      readJSON(CONFIG.STORAGE.PROGRESS, null)
    );

    const reviews = readJSON(CONFIG.STORAGE.REVIEW, {});

    if (reviews && typeof reviews === "object") {
      CATEGORIES.forEach(category => {
        state.latestReview[category] =
          Array.isArray(reviews[category])
            ? reviews[category]
            : [];
      });
    }

    /*
      Migrate older single-category score values.
      The legacy values belong to the previously selected category.
    */

    const category = state.mode;

    state.progress[category].bestScore = Math.max(
      state.progress[category].bestScore,
      safeNumber(storageGet(CONFIG.STORAGE.BEST, "0"))
    );

    state.progress[category].totalScore = Math.max(
      state.progress[category].totalScore,
      safeNumber(storageGet(CONFIG.STORAGE.TOTAL, "0"))
    );

    const legacyUsed = readJSON(CONFIG.STORAGE.USED, []);

    if (Array.isArray(legacyUsed)) {
      state.progress[category].usedQuestionIds = [
        ...new Set([
          ...state.progress[category].usedQuestionIds,
          ...legacyUsed
            .filter(id => typeof id === "string")
        ])
      ];
    }

    const legacyCompleted = readJSON(
      CONFIG.STORAGE.COMPLETED,
      {}
    );

    if (
      legacyCompleted &&
      Array.isArray(legacyCompleted[category])
    ) {
      state.progress[category].completedRounds = [
        ...new Set([
          ...state.progress[category].completedRounds,
          ...legacyCompleted[category]
            .map(Number)
            .filter(n => Number.isInteger(n) && n > 0)
        ])
      ];
    }

    saveProgress();
  }

  function saveProgress() {
    saveJSON(CONFIG.STORAGE.PROGRESS, state.progress);
    saveJSON(CONFIG.STORAGE.REVIEW, state.latestReview);

    storageSet(CONFIG.STORAGE.LANGUAGE, state.language);
    storageSet(CONFIG.STORAGE.MODE, state.mode);

    const progress = state.progress[state.mode];

    storageSet(CONFIG.STORAGE.BEST, progress.bestScore);
    storageSet(CONFIG.STORAGE.TOTAL, progress.totalScore);

    saveJSON(CONFIG.STORAGE.USED, progress.usedQuestionIds);

    saveJSON(CONFIG.STORAGE.COMPLETED, {
      traffic: state.progress.traffic.completedRounds
    });
  }

  /* =====================================================
     6. QUESTION DATA HELPERS
  ===================================================== */

  function extractQuestionArray(data) {
    if (Array.isArray(data)) return data;

    if (!data || typeof data !== "object") return [];

    if (Array.isArray(data.questions)) return data.questions;
    if (Array.isArray(data.data)) return data.data;

    if (Array.isArray(data.traffic)) return data.traffic;

    return [];
  }

  function firstNonEmptyString(values) {
    for (const value of values) {
      if (value === undefined || value === null) continue;

      const text = String(value).trim();

      if (text) return text;
    }

    return "";
  }

  function getQuestionText(raw) {
    return firstNonEmptyString([
      raw.question,
      raw.question_en,
      raw.text
    ]);
  }

  function getKinyarwandaQuestion(raw) {
    return firstNonEmptyString([
      raw.question_rw,
      raw.question_kinyarwanda,
      raw.text_rw
    ]);
  }

  function normalizeOptionArray(value) {
    let options = [];

    if (Array.isArray(value)) {
      options = value.map(option => String(option ?? "").trim());
    } else if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value)
    ) {
      options = Object.keys(value)
        .sort((a, b) =>
          a.localeCompare(a, undefined, { numeric: true })
        )
        .map(key => String(value[key] ?? "").trim());
    }

    return options;
  }

  function getOptions(raw, language) {
    const candidates = language === "rw"
      ? [raw.options_rw, raw.options_kinyarwanda]
      : language === "fr"
        ? [raw.options_fr]
        : [raw.options, raw.options_en];

    /*
      Prefer the first complete four-option array.
      A malformed first field must not hide a valid second field.
    */

    for (const candidate of candidates) {
      const options = normalizeOptionArray(candidate);

      if (
        options.length === 4 &&
        options.every(option => option.length > 0)
      ) {
        return options;
      }
    }

    /*
      Return the first supplied candidate if no complete
      candidate exists. Validation will report the problem.
    */

    for (const candidate of candidates) {
      const options = normalizeOptionArray(candidate);

      if (options.length > 0) return options;
    }

    return [];
  }

  /* =====================================================
     7. ANSWER VALIDATION
  ===================================================== */

  function answerTextToIndex(value, englishOptions, rwOptions) {
    if (value === undefined || value === null || value === "") {
      return -1;
    }

    if (typeof value === "number") {
      if (!Number.isInteger(value)) return -1;

      if (value === 0) return 0;

      if (value >= 1 && value <= 4) {
        return value - 1;
      }

      return -1;
    }

    const text = String(value).trim();

    if (!text) return -1;

    const letter = text.match(
      /^(?:OPTION\s*)?([A-D])[\s.)-]*$/i
    );

    if (letter) {
      return LETTERS.indexOf(letter[1].toUpperCase());
    }

    const numeric = text.match(
      /^(?:OPTION\s*)?([1-4])[\s.)-]*$/i
    );

    if (numeric) {
      return Number(numeric[1]) - 1;
    }

    const normalized = text.toLocaleLowerCase();

    for (let index = 0; index < 4; index++) {
      if (
        englishOptions[index]?.trim().toLocaleLowerCase() === normalized ||
        rwOptions[index]?.trim().toLocaleLowerCase() === normalized
      ) {
        return index;
      }
    }

    return -1;
  }

  function findAnswerIndex(raw, englishOptions, rwOptions) {
    /*
      Explicit zero-based index fields take priority.
    */

    for (const value of [
      raw.answerIndex,
      raw.correctIndex,
      raw.correct_option_index
    ]) {
      if (value === undefined || value === null || value === "") {
        continue;
      }

      const number = Number(value);

      if (
        Number.isInteger(number) &&
        number >= 0 &&
        number <= 3
      ) {
        return number;
      }
    }

    const answerFields = [
      raw.answer,
      raw.correctAnswer,
      raw.correct_answer,
      raw.answer_en,
      raw.answer_rw,
      raw.correct
    ];

    for (const value of answerFields) {
      const index = answerTextToIndex(
        value,
        englishOptions,
        rwOptions
      );

      if (index >= 0 && index <= 3) return index;
    }

    return -1;
  }

  /* =====================================================
     8. NORMALIZE AND VALIDATE QUESTIONS
  ===================================================== */

  function normalizeQuestion(raw) {
    const errors = [];

    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return {
        question: null,
        errors: ["Question must be a JSON object."]
      };
    }

    /*
      IDs are required. Do not silently invent question IDs.
    */

    const id = typeof raw.id === "string"
      ? raw.id.trim()
      : "";

    if (!id) {
      errors.push("Missing or invalid question ID.");
    }

    const category = normalizeMode(
      raw.category ?? raw.mode ?? raw.type
    );

    if (!category) {
      errors.push("This release supports road-safety questions only.");
    }

    const questionEn = getQuestionText(raw);
    const questionRw = getKinyarwandaQuestion(raw);
    const questionFr = firstNonEmptyString([raw.question_fr, raw.text_fr]);

    if (!questionEn && !questionRw) {
      errors.push("Missing question text.");
    }

    let englishOptions = getOptions(raw, "en");
    let rwOptions = getOptions(raw, "rw");
    const frOptions = getOptions(raw, "fr");

    /*
      If a language is completely absent, use the available
      four-option language as fallback.
      If a language has malformed options, do not hide that error.
    */

    if (
      !englishOptions.length &&
      rwOptions.length === 4 &&
      rwOptions.every(option => option)
    ) {
      englishOptions = [...rwOptions];
    }

    if (
      !rwOptions.length &&
      englishOptions.length === 4 &&
      englishOptions.every(option => option)
    ) {
      rwOptions = [...englishOptions];
    }

    if (englishOptions.length !== 4) {
      errors.push(
        `English options must contain exactly 4 choices; found ${englishOptions.length}.`
      );
    }

    if (
      englishOptions.length === 4 &&
      englishOptions.some(option => !option)
    ) {
      errors.push("English options contain an empty choice.");
    }

    if (
      englishOptions.length === 4 &&
      new Set(
        englishOptions.map(option => option.toLocaleLowerCase())
      ).size !== 4
    ) {
      errors.push("English options contain duplicate choices.");
    }

    if (rwOptions.length !== 4) {
      errors.push(
        `Kinyarwanda options must contain exactly 4 choices; found ${rwOptions.length}.`
      );
    }

    if (
      rwOptions.length === 4 &&
      rwOptions.some(option => !option)
    ) {
      errors.push("Kinyarwanda options contain an empty choice.");
    }

    if (
      rwOptions.length === 4 &&
      new Set(
        rwOptions.map(option => option.toLocaleLowerCase())
      ).size !== 4
    ) {
      errors.push("Kinyarwanda options contain duplicate choices.");
    }

    const correctIndex = findAnswerIndex(
      raw,
      englishOptions,
      rwOptions
    );

    if (correctIndex < 0 || correctIndex > 3) {
      errors.push(
        "Correct answer does not match any of the four options."
      );
    }

    if (errors.length) {
      return { question: null, errors };
    }

    const explanationEn = firstNonEmptyString([
      raw.explanation,
      raw.explanation_en
    ]);

    const explanationRw = firstNonEmptyString([
      raw.explanation_rw,
      raw.explanation_kinyarwanda,
      raw.explanation,
      raw.explanation_en
    ]);
    const explanationFr = firstNonEmptyString([raw.explanation_fr]);

    const image = firstNonEmptyString([
      raw.image,
      raw.image_url
    ]);

    return {
      question: {
        id,
        category,

        question: questionEn || questionRw,
        question_rw: questionRw || questionEn,
        question_fr: questionFr,

        options: englishOptions,
        options_rw: rwOptions,
        options_fr: frOptions,

        answerIndex: correctIndex,
        answer: englishOptions[correctIndex],
        answer_rw: rwOptions[correctIndex],
        answer_fr: frOptions[correctIndex] || "",

        explanation: explanationEn,
        explanation_rw: explanationRw,
        explanation_fr: explanationFr,

        image
      },
      errors: []
    };
  }

  /* =====================================================
     9. LOAD QUESTIONS.JSON
  ===================================================== */

  async function loadQuestions() {
    if (state.loading) return;

    state.loading = true;
    state.loaded = false;

    const retryButton = $("retryQuestionsBtn");
    if (retryButton) retryButton.hidden = true;

    showMessage(
      state.language === "rw"
        ? "Ibibazo birimo gufunguka. Tegereza akanya..."
        : state.language === "fr"
          ? "Préparation des questions. Veuillez patienter..."
          : "Preparing your questions. This usually takes a moment..."
    );

    clearError();

    setDisabled("startBtn", true);
    setDisabled("confirmSetupBtn", true);

    try {
      const controller = new AbortController();
      const requestTimeout = setTimeout(() => controller.abort(), 15000);
      let response;

      try {
        response = await fetch(CONFIG.QUESTIONS_FILE, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
          headers: { Accept: "application/json" }
        });
      } finally {
        clearTimeout(requestTimeout);
      }

      if (!response.ok) {
        throw new Error(
          `Could not load questions.json. HTTP ${response.status}. Check that the file is in the project root.`
        );
      }

      const responseText = await response.text();

      if (!responseText.trim()) {
        throw new Error("questions.json is empty.");
      }

      let data;

      try {
        data = JSON.parse(responseText);
      } catch (error) {
        throw new Error(
          `Invalid JSON syntax: ${error.message}`
        );
      }

      const rawQuestions = extractQuestionArray(data);

      if (!rawQuestions.length) {
        throw new Error(
          "No question array found. Check the structure of questions.json."
        );
      }

      const normalized = [];
      const seenIds = new Map();
      const seenQuestionTexts = new Map();

      let invalidCount = 0;
      let duplicateCount = 0;
      let repeatedTextCount = 0;

      const errors = [];

      rawQuestions.forEach((raw, index) => {
        const result = normalizeQuestion(raw);

        if (!result.question) {
          invalidCount++;

          errors.push({
            index: index + 1,
            id: raw && raw.id
              ? String(raw.id)
              : "Missing ID",
            reasons: result.errors
          });

          return;
        }

        const question = result.question;
        const currentIndex = index + 1;

        /*
          Reject duplicate IDs.
          Keep the first valid occurrence.
        */

        if (seenIds.has(question.id)) {
          duplicateCount++;

          errors.push({
            index: currentIndex,
            firstIndex: seenIds.get(question.id),
            id: question.id,
            reasons: ["Duplicate question ID."]
          });

          return;
        }

        seenIds.set(question.id, currentIndex);

        /*
          Detect repeated question text in both languages.
          Punctuation and letter case do not affect comparison.
        */

        const textKeys = [
          normalizeQuestionText(question.question),
          normalizeQuestionText(question.question_rw)
        ]
          .filter(Boolean)
          .map(text => `${question.category}:${text}`);

        const repeatedMatch = textKeys.find(key =>
          seenQuestionTexts.has(key)
        );

        if (repeatedMatch) {
          repeatedTextCount++;

          const firstQuestion = seenQuestionTexts.get(repeatedMatch);

          errors.push({
            index: currentIndex,
            firstIndex: firstQuestion.index,
            id: question.id,
            firstId: firstQuestion.id,
            reasons: [
              "Repeated question text in English or Kinyarwanda."
            ]
          });

          return;
        }

        textKeys.forEach(key => {
          seenQuestionTexts.set(key, {
            index: currentIndex,
            id: question.id
          });
        });

        normalized.push(question);
      });

      const trafficCount = normalized.filter(
        question => question.category === "traffic"
      ).length;

      state.diagnostics = {
        total: rawQuestions.length,
        valid: normalized.length,
        invalid: invalidCount,
        duplicates: duplicateCount,
        repeatedTextCount,
        traffic: trafficCount,
        errors
      };

      if (!normalized.length) {
        console.error(
          "No valid questions found:",
          state.diagnostics
        );

        throw new Error(
          `No valid questions found. Invalid: ${invalidCount}. Duplicate IDs: ${duplicateCount}. Repeated questions: ${repeatedTextCount}. Check questions.json.`
        );
      }

      state.questions = normalized;
      state.loaded = true;
      if (retryButton) retryButton.hidden = true;

      /*
        Remove saved IDs that no longer exist.
        Keep valid progress and scores.
      */

      CATEGORIES.forEach(category => {
        const availableIds = new Set(
          normalized
            .filter(question => question.category === category)
            .map(question => question.id)
        );

        state.progress[category].usedQuestionIds =
          state.progress[category].usedQuestionIds.filter(
            id => availableIds.has(id)
          );

        const totalRounds = Math.ceil(
          normalized.filter(q => q.category === category).length /
          CONFIG.QUESTIONS_PER_ROUND
        );

        state.progress[category].completedRounds =
          state.progress[category].completedRounds.filter(
            round => round <= totalRounds
          );
      });

      saveProgress();

      updateHome();
      updateRounds();
      updateReviewButton();
      updateSetupButtons();

      const loadedMessage =
        state.language === "rw"
          ? `${normalized.length} ibibazo byapakiwe neza. Ibibazo by’umutekano wo mu muhanda: ${trafficCount}.`
          : state.language === "fr"
            ? `${normalized.length} questions chargées. Les quiz en français proposent ${getCategoryQuestions().length} questions entièrement traduites.`
            : `Loaded ${normalized.length} questions successfully. Road-safety questions: ${trafficCount}.`;

      showMessage(loadedMessage);

      if (invalidCount || duplicateCount || repeatedTextCount) {
        showError(
          `${invalidCount} invalid, ${duplicateCount} duplicate IDs, and ${repeatedTextCount} repeated questions were skipped. ${normalized.length} valid questions loaded.`
        );

        console.warn(
          "Skipped questions:",
          state.diagnostics.errors
        );
      }

      restoreSession();

      console.info(
        "Quiz Master question diagnostics:",
        state.diagnostics
      );

    } catch (error) {
      console.error("Question loading failed:", error);

      state.questions = [];
      state.loaded = false;

      showMessage(
        state.language === "rw"
          ? "Ibibazo ntibyashoboye gupakirwa."
          : "Questions could not be loaded."
      );

      const friendlyError = error && error.name === "AbortError"
        ? (state.language === "rw"
            ? "Gufungura ibibazo byarengeje igihe. Reba internet wongere ugerageze."
            : "Loading timed out. Check your connection and try again.")
        : (error.message || "Unknown question loading error.");

      showError(friendlyError);
      if (retryButton) retryButton.hidden = false;

      updateHome();
      updateSetupButtons();

      document.dispatchEvent(
        new CustomEvent("quizmaster:error", {
          detail: {
            message: error.message || "Question loading failed."
          }
        })
      );

    } finally {
      state.loading = false;
      updateSetupButtons();
      updateHome();
    }
  }

  /* =====================================================
     10. CATEGORY AND ROUND HELPERS
  ===================================================== */

  function getCategoryQuestions(category = state.mode) {
    return state.questions.filter(question => {
      if (question.category !== category) return false;
      if (state.language === "fr") {
        return Boolean(question.question_fr) &&
          Array.isArray(question.options_fr) &&
          question.options_fr.length === 4 &&
          question.options_fr.every(Boolean) &&
          Boolean(question.answer_fr) &&
          Boolean(question.explanation_fr);
      }
      return true;
    });
  }

  function getTotalRounds(category = state.mode) {
    return Math.ceil(
      getCategoryQuestions(category).length /
      CONFIG.QUESTIONS_PER_ROUND
    );
  }

  function getUnlockedRound(category = state.mode) {
    const completed = state.progress[category].completedRounds;

    let round = 1;

    while (completed.includes(round)) {
      round++;
    }

    return round;
  }

  function getRoundTime() {
    return CONFIG.TRAFFIC_TIME;
  }

  /* =====================================================
     11. SETUP AND SELECTION
  ===================================================== */

  function updateChoiceButtons() {
    document.querySelectorAll(".language-btn").forEach(button => {
      const selected =
        button.dataset.language === state.language;

      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    document.querySelectorAll(".mode-btn").forEach(button => {
      const selected =
        button.dataset.mode === state.mode;

      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function updateSummary() {
    const summary = $("selectionSummary");
    if (!summary) return;

    const languageName = state.language === "rw"
      ? "Ikinyarwanda"
      : state.language === "fr" ? "Français" : "English";

    summary.textContent = state.language === "fr"
      ? `${languageName} • ${getCategoryName()} • ${getCategoryQuestions().length} questions disponibles`
      : `${languageName} • ${getCategoryName()} • ${getCategoryQuestions().length} ${state.language === "rw" ? "ibibazo bihari" : "questions available"}`;
  }

  function updateSetupButtons() {
    const count = getCategoryQuestions().length;

    const canConfirm =
      state.loaded &&
      count > 0 &&
      !state.loading;

    const canStart =
      state.loaded &&
      state.setupConfirmed &&
      count > 0 &&
      !state.loading;

    setDisabled("confirmSetupBtn", !canConfirm);
    setDisabled("startBtn", !canStart);

    updateChoiceButtons();
    updateSummary();
  }

  function chooseLanguage(language) {
    state.language = normalizeLanguage(language);
    state.setupConfirmed = false;

    storageSet(CONFIG.STORAGE.LANGUAGE, state.language);

    clearError();
    updateSetupButtons();
    updateHome();
    updateRounds();
    updateReviewButton();
  }

  function chooseMode(mode) {
    const normalized = normalizeMode(mode);

    if (!normalized) {
      showError("Please choose a valid category.");
      return;
    }

    state.mode = normalized;
    state.setupConfirmed = false;

    storageSet(CONFIG.STORAGE.MODE, state.mode);

    clearError();
    updateHome();
    updateRounds();
    updateReviewButton();
    updateSetupButtons();
  }

  function confirmSetup() {
    if (!state.loaded) {
      showError(
        state.language === "rw"
          ? "Tegereza ibibazo bibanze gupakirwa."
          : "Questions are still loading. Please wait."
      );
      return;
    }

    const count = getCategoryQuestions().length;

    if (!count) {
      state.setupConfirmed = false;

      showError(
        state.language === "rw"
          ? `Nta bibazo byemewe biri muri ${getCategoryName()}. Reba questions.json.`
          : state.language === "fr"
            ? `Aucune question valide n’est disponible en ${getCategoryName()}. Vérifiez le fichier de questions.`
            : `There are no valid questions in ${getCategoryName()}. Check questions.json.`
      );

      updateSetupButtons();
      return;
    }

    state.setupConfirmed = true;

    clearError();
    saveProgress();

    showMessage(
      state.language === "rw"
        ? `${count} ibibazo byiteguye. Ushobora gutangira gukina.`
        : state.language === "fr"
          ? `${count} questions sont prêtes. Vous pouvez commencer le quiz.`
          : `${count} questions are ready. You can start the quiz.`
    );

    updateSetupButtons();
  }

  /* =====================================================
     12. SCREEN NAVIGATION
  ===================================================== */

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach(screen => {
      screen.classList.remove("active");
    });

    const target = $(screenId);

    if (target) {
      target.classList.add("active");
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  function goHome() {
    stopTimer();

    if (
      state.currentQuestions.length &&
      !state.roundFinished
    ) {
      saveSession();
    }

    showScreen("homeScreen");
    updateHome();
    updateSetupButtons();
  }

  /* =====================================================
     13. HOME SCREEN
  ===================================================== */

  function updateStaticLanguageLabels() {
    const lang = state.language;
    const set = (selector, value) => { const node = document.querySelector(selector); if (node) node.textContent = value; };
    const homeTitle = lang === "fr" ? "Bienvenue sur Quiz Master Rwanda !" : lang === "rw" ? "Ikaze muri Quiz Master Rwanda!" : "Welcome to Quiz Master Rwanda!";
    set("#homeScreen h1", homeTitle);
    const heading = document.querySelector("#homeScreen .setup-section .section-heading");
    if (heading) heading.innerHTML = `<span class="step-number">1</span> ${lang === "fr" ? "Choisissez votre langue" : lang === "rw" ? "Hitamo ururimi ushaka gukinamo" : "Choose your quiz language"}`;
    set("#homeScreen .setup-hint", lang === "fr" ? "🚦 Règles de circulation, panneaux, leçons pratiques et examens blancs." : lang === "rw" ? "🚦 Ibibazo by’umutekano wo mu muhanda, ibyapa, amasomo n’ibizamini." : "🚦 Road safety quizzes, traffic signs, practical lessons and mock examinations.");
    set("#homeScreen .tagline", lang === "fr" ? "Règles routières • Apprendre • Rester en sécurité" : lang === "rw" ? "Amategeko y'umuhanda • Kwiga • Kugira umutekano" : "Road Rules • Learn • Stay Safe");
    set("#homeScreen .welcome-description", lang === "fr" ? "Choisissez une langue, apprenez les règles de circulation et entraînez-vous à utiliser la route en sécurité." : lang === "rw" ? "Hitamo ururimi, wige amategeko y'umuhanda, usobanukirwe ibyapa kandi witoze gukoresha umuhanda neza." : "Choose a language, learn road rules, understand traffic signs and practise safer road use.");
    const quickLinks = document.querySelectorAll("#homeScreen .home-quick-links a, #homeScreen .home-quick-links button");
    if (quickLinks[0]) quickLinks[0].textContent = lang === "fr" ? "📚 Leçons de sécurité routière" : lang === "rw" ? "📚 Amasomo y'umuhanda" : "📚 Road Safety Lessons";
    if (quickLinks[1]) quickLinks[1].textContent = lang === "fr" ? "🚦 Panneaux et exercices" : lang === "rw" ? "🚦 Ibyapa n'imyitozo" : "🚦 Signs & Practice";
    if (quickLinks[2]) quickLinks[2].textContent = lang === "fr" ? "ℹ️ À propos" : lang === "rw" ? "ℹ️ Abo turibo" : "ℹ️ About Quiz Master";
    set("#confirmSetupBtn", lang === "fr" ? "Confirmer" : lang === "rw" ? "Emeza" : "Confirm setup");
    set("#startBtn", lang === "fr" ? "Commencer" : lang === "rw" ? "Tangira" : "Start quiz");
    set("#continueBtn", lang === "fr" ? "Continuer le quiz" : lang === "rw" ? "Komeza aho wari ugeze" : "Continue quiz");
    set("#retryQuestionsBtn", lang === "fr" ? "Réessayer" : lang === "rw" ? "Ongera ugerageze" : "Retry loading questions");
    set("#quizReviewBtn", lang === "fr" ? "Revoir les réponses" : lang === "rw" ? "Subiramo ibisubizo" : "Review answers");
    set("#quizHomeBtn", lang === "fr" ? "Accueil" : lang === "rw" ? "Ahabanza" : "Home");
    set("#nextQuestionBtn", lang === "fr" ? "Question suivante" : lang === "rw" ? "Ikibazo gikurikira" : "Next question");
    set("#resultHomeBtn", lang === "fr" ? "Accueil" : lang === "rw" ? "Ahabanza" : "Home");
    set("#retryRoundBtn", lang === "fr" ? "Recommencer la série" : lang === "rw" ? "Subiramo icyiciro" : "Retry round");
    set("#nextRoundBtn", lang === "fr" ? "Série suivante" : lang === "rw" ? "Icyiciro gikurikira" : "Next round");
    set("#reviewHomeBtn", lang === "fr" ? "Accueil" : lang === "rw" ? "Ahabanza" : "Home");
    set("#roundsHomeBtn", lang === "fr" ? "Accueil" : lang === "rw" ? "Ahabanza" : "Home");
    set("#settingsHomeBtn", lang === "fr" ? "Accueil" : lang === "rw" ? "Ahabanza" : "Home");

    const menuLabels = {
      fr: ["☰ Menu", "🤖 Assistant d’étude", "🏆 Mes progrès et séries", "📝 Revoir les réponses", "🚦 Académie de sécurité routière", "⚙️ Paramètres", "📤 Partager Quiz Master"],
      rw: ["☰ Ibikubiyemo", "🤖 Umufasha wo kwiga", "🏆 Iterambere n'ibice by'ibizamini", "📝 Subiramo ibisubizo", "🚦 Ishuri ry'umutekano wo mu muhanda", "⚙️ Igenamiterere", "📤 Sangiza Quiz Master"],
      en: ["☰ Menu", "🤖 Smart Study Helper", "🏆 My Progress & Quiz Rounds", "📝 Review Answers", "🚦 Road Safety Academy", "⚙️ Settings", "📤 Share Quiz Master"]
    }[lang];
    ["#moreMenuBtn", "#qmTutorMenuBtn", "#roundsBtn", "#reviewAnswersBtn", "#roadSignsMenuBtn", "#settingsBtn", "#shareBtn"]
      .forEach((selector, index) => set(selector, menuLabels[index]));

    const statLabels = lang === "fr"
      ? ["Série en cours", "Meilleur résultat", "Étoiles"]
      : lang === "rw"
        ? ["Icyiciro urimo", "Amanota meza", "Inyenyeri"]
        : ["Practice Round", "Best Result", "Stars"];
    document.querySelectorAll("#homeScreen .stat span").forEach((node, index) => {
      if (statLabels[index]) node.textContent = statLabels[index];
    });

    set(".pi-auth-copy strong", lang === "fr" ? "Connexion Pi Network (facultative)" : lang === "rw" ? "Kwinjira muri Pi Network (si ngombwa)" : "Pi Network sign-in (optional)");
    set(".pi-auth-copy p", lang === "fr" ? "La connexion Pi est facultative. Vous pouvez apprendre et faire les quiz sans vous connecter." : lang === "rw" ? "Kwinjira muri Pi si itegeko. Ushobora kwiga no gukora ibizamini utinjiye muri Pi." : "Pi sign-in is optional. You can learn and take quizzes without signing in.");
    set("#piLoginBtn", lang === "fr" ? "Se connecter avec Pi" : lang === "rw" ? "Injira ukoresheje Pi" : "Sign in with Pi");

    set("#roundsScreen h1", lang === "fr" ? "🏆 Mes progrès et séries" : lang === "rw" ? "🏆 Iterambere ryanjye n'ibice by'ibizamini" : "🏆 My Progress & Quiz Rounds");
    set("#reviewScreen h1", lang === "fr" ? "📝 Revoir les réponses" : lang === "rw" ? "📝 Subiramo ibisubizo" : "📝 Review Answers");
    set("#settingsScreen h1", lang === "fr" ? "⚙️ Paramètres" : lang === "rw" ? "⚙️ Igenamiterere" : "⚙️ Settings");
  }

  function updateHome() {
    updateStaticLanguageLabels();
    const category = state.mode;
    const progress = state.progress[category];

    const unlocked = getUnlockedRound(category);
    const total = getTotalRounds(category);

    const displayRound = total > 0
      ? (unlocked > total ? 1 : unlocked)
      : 0;

    setText("homeRound", displayRound);
    setText("homeScore", progress.bestScore);

    const completedCount = progress.completedRounds.length;

    const stars = completedCount > 0
      ? "⭐".repeat(
          Math.min(5, Math.max(1, Math.ceil(completedCount / 2)))
        )
      : "⭐";

    setText("homeStars", stars);

    const session = readJSON(CONFIG.STORAGE.SESSION, null);

    const hasSession =
      validateSavedSession(session) &&
      session.category === category;

    if (hasSession) {
      showElement("continueBtn", "block");
    } else {
      hideElement("continueBtn");
    }

    updateSetupButtons();
  }

  /* =====================================================
     14. SAVE AND RESTORE SESSION
  ===================================================== */

  function saveSession() {
    if (
      !state.currentQuestions.length ||
      state.roundFinished
    ) {
      return;
    }

    saveJSON(CONFIG.STORAGE.SESSION, {
      version: CONFIG.SESSION_VERSION,
      category: state.mode,
      language: state.language,
      round: state.currentRound,
      questions: state.currentQuestions,
      currentQuestionIndex: state.currentQuestionIndex,
      selectedOption: state.selectedOption,
      answers: state.answers,
      score: state.score,
      correctAnswers: state.correctAnswers,
      submitted: state.submitted,
      timer: state.timer
    });
  }

  function clearSession() {
    storageRemove(CONFIG.STORAGE.SESSION);
  }

  function validateSavedSession(session) {
    if (
      !session ||
      typeof session !== "object" ||
      !Array.isArray(session.questions) ||
      !session.questions.length ||
      !isValidCategory(session.category)
    ) {
      return false;
    }

    if (
      session.questions.length > CONFIG.QUESTIONS_PER_ROUND ||
      !Number.isInteger(Number(session.round)) ||
      Number(session.round) < 1
    ) {
      return false;
    }

    const currentQuestions = getCategoryQuestions(session.category);

    const currentIds = new Set(
      currentQuestions.map(question => question.id)
    );

    const savedIds = session.questions.map(question =>
      String(question?.id || "")
    );

    if (
      savedIds.some(id => !id || !currentIds.has(id)) ||
      new Set(savedIds).size !== savedIds.length
    ) {
      return false;
    }

    const index = Number(session.currentQuestionIndex);

    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= session.questions.length
    ) {
      return false;
    }

    const selected = session.selectedOption;

    if (
      selected !== null &&
      (!Number.isInteger(selected) || selected < -1 || selected > 3)
    ) {
      return false;
    }

    if (
      !Number.isFinite(Number(session.timer)) ||
      Number(session.timer) < 0 ||
      Number(session.timer) > CONFIG.TRAFFIC_TIME
    ) {
      return false;
    }

    if (
      !Array.isArray(session.answers) ||
      !Number.isFinite(Number(session.score)) ||
      Number(session.score) < 0 ||
      !Number.isFinite(Number(session.correctAnswers)) ||
      Number(session.correctAnswers) < 0
    ) {
      return false;
    }

    return true;
  }

  function restoreSession() {
    const session = readJSON(CONFIG.STORAGE.SESSION, null);

    if (!validateSavedSession(session)) {
      if (session) clearSession();

      updateHome();
      return;
    }

    updateHome();
  }

  function restoreQuestionOrder(savedQuestion, currentQuestion) {
    const restored = { ...currentQuestion };

    const savedOptions = savedQuestion._displayOptions;

    if (
      Array.isArray(savedOptions) &&
      savedOptions.length === 4 &&
      savedOptions.every(option =>
        option &&
        Number.isInteger(option.originalIndex) &&
        option.originalIndex >= 0 &&
        option.originalIndex <= 3
      ) &&
      new Set(
        savedOptions.map(option => option.originalIndex)
      ).size === 4
    ) {
      restored._displayOptions = savedOptions.map(option => ({
        en: String(
          option.en ?? currentQuestion.options[option.originalIndex]
        ),
        rw: String(
          option.rw ?? currentQuestion.options_rw[option.originalIndex]
        ),
        fr: String(
          option.fr ?? currentQuestion.options_fr?.[option.originalIndex] ?? ""
        ),
        originalIndex: option.originalIndex
      }));
    }

    return restored;
  }

  function continueQuiz() {
    if (!state.loaded) {
      showError("Questions are still loading.");
      return;
    }

    const session = readJSON(CONFIG.STORAGE.SESSION, null);

    if (!validateSavedSession(session)) {
      clearSession();

      showError(
        state.language === "rw"
          ? "Nta quiz yabitswe yemewe ihari. Tangira indi nshya."
          : "There is no valid saved quiz to continue."
      );

      updateHome();
      return;
    }

    state.mode = session.category;
    state.language = normalizeLanguage(session.language);

    const questionBank = new Map(
      state.questions.map(question => [question.id, question])
    );

    state.currentQuestions = session.questions.map(savedQuestion => {
      const currentQuestion = questionBank.get(
        String(savedQuestion.id)
      );

      if (!currentQuestion) return null;

      return restoreQuestionOrder(
        savedQuestion,
        currentQuestion
      );
    });

    if (
      !state.currentQuestions.length ||
      state.currentQuestions.some(question => question === null)
    ) {
      clearSession();

      showError(
        state.language === "rw"
          ? "Quiz wari warabitse ntikijyanye n'ibibazo biriho. Tangira indi nshya."
          : "Your saved quiz is incompatible with the current questions. Please start a new one."
      );

      updateHome();
      return;
    }

    state.currentRound = Math.max(
      1,
      safeNumber(session.round, 1)
    );

    state.currentQuestionIndex = Math.max(
      0,
      Math.min(
        safeNumber(session.currentQuestionIndex),
        state.currentQuestions.length - 1
      )
    );

    state.selectedOption = session.selectedOption;

    state.answers = session.answers.filter(answer =>
      answer &&
      typeof answer === "object" &&
      typeof answer.id === "string" &&
      answer.category === state.mode
    );

    state.score = Math.max(
      0,
      safeNumber(session.score)
    );

    state.correctAnswers = Math.max(
      0,
      safeNumber(session.correctAnswers)
    );

    state.submitted = Boolean(session.submitted);
    state.roundFinished = false;

    state.timer = Math.max(
      0,
      Math.min(
        safeNumber(session.timer, getRoundTime()),
        getRoundTime()
      )
    );

    state.setupConfirmed = true;

    saveProgress();
    updateChoiceButtons();
    updateHome();
    updateSetupButtons();

    showScreen("quizScreen");
    renderQuestion();

    if (!state.submitted && state.timer > 0) {
      startTimer();
    } else if (!state.submitted && state.timer <= 0) {
      handleTimeExpired();
    }
  }

  /* =====================================================
     15. CREATE ROUND QUESTIONS
  ===================================================== */

  function createRoundQuestions() {
    const category = state.mode;
    const allQuestions = getCategoryQuestions(category);

    if (!allQuestions.length) return [];

    const progress = state.progress[category];
    const usedIds = new Set(progress.usedQuestionIds);

    let available = allQuestions.filter(
      question => !usedIds.has(question.id)
    );

    /*
      Start a fresh cycle only when all questions
      in this category have been used.
    */

    if (!available.length) {
      progress.usedQuestionIds = [];
      available = [...allQuestions];
    }

    const selected = shuffle(available).slice(
      0,
      CONFIG.QUESTIONS_PER_ROUND
    );

    selected.forEach(question => {
      if (!progress.usedQuestionIds.includes(question.id)) {
        progress.usedQuestionIds.push(question.id);
      }
    });

    saveProgress();

    return selected;
  }

  function markQuestionsUsed(questions, category = state.mode) {
    const progress = state.progress[category];

    const ids = new Set(progress.usedQuestionIds);

    questions.forEach(question => {
      if (question?.id) ids.add(question.id);
    });

    progress.usedQuestionIds = [...ids];

    saveProgress();
  }

  function releaseQuestions(questions, category = state.mode) {
    const progress = state.progress[category];

    const releasedIds = new Set(
      questions.map(question => question.id)
    );

    progress.usedQuestionIds =
      progress.usedQuestionIds.filter(
        id => !releasedIds.has(id)
      );

    saveProgress();
  }

  /* =====================================================
     16. START ROUND
  ===================================================== */

  function startRound(round, retryQuestions = null) {
    if (!state.loaded) {
      showError("Questions have not loaded yet.");
      return;
    }

    if (!state.setupConfirmed && !retryQuestions) {
      showError("Please confirm your language and category first.");
      return;
    }

    const requestedRound = Math.max(
      1,
      safeNumber(round, 1)
    );

    const totalRounds = getTotalRounds(state.mode);

    if (totalRounds <= 0) {
      showError("No rounds are available in this category.");
      return;
    }

    if (!retryQuestions && requestedRound > totalRounds) {
      showError(
        state.language === "rw"
          ? "Nta yindi round ihari. Tangira cycle nshya."
          : "No further round is available. Start a new cycle."
      );

      updateHome();
      updateRounds();
      return;
    }

    const unlocked = getUnlockedRound(state.mode);

    if (!retryQuestions && requestedRound !== unlocked) {
      showError(
        "This round is locked or has already been completed."
      );
      return;
    }

    const questions = retryQuestions
      ? [...retryQuestions]
      : createRoundQuestions();

    if (!questions.length) {
      showError(
        "No questions are available. Check questions.json."
      );
      return;
    }

    stopTimer();

    state.currentRound = requestedRound;
    state.currentQuestions = questions.map(question => ({
      ...question
    }));

    /*
      Retried questions must remain marked as used.
      This prevents them from appearing in another round
      before the retry is completed.
    */

    if (retryQuestions) {
      markQuestionsUsed(state.currentQuestions);
    }

    state.currentQuestionIndex = 0;
    state.selectedOption = null;
    state.answers = [];

    state.score = 0;
    state.correctAnswers = 0;
    state.timer = getRoundTime();

    state.submitted = false;
    state.roundFinished = false;

    clearSession();
    saveProgress();

    updateNextRoundButton(false);

    showScreen("quizScreen");
    renderQuestion();
    startTimer();
  }

  /* =====================================================
     17. QUESTION AND OPTIONS
  ===================================================== */

  function getCurrentQuestion() {
    return state.currentQuestions[
      state.currentQuestionIndex
    ] || null;
  }

  function getDisplayOptions(question) {
    const options = question.options.map((english, index) => ({
      en: english,
      rw: question.options_rw[index] || english,
      fr: question.options_fr?.[index] || "",
      originalIndex: index
    }));

    return shuffle(options);
  }

  function getSavedOptionOrder(question) {
    if (!Array.isArray(question._displayOptions)) {
      question._displayOptions = getDisplayOptions(question);
    }

    return question._displayOptions;
  }

  /* =====================================================
     18. RENDER QUESTION
  ===================================================== */

  function renderQuestion() {
    const question = getCurrentQuestion();

    if (!question) {
      finishRound();
      return;
    }

    setText("roundLabel", state.language === "fr" ? `Série ${state.currentRound}` : state.language === "rw" ? `Icyiciro ${state.currentRound}` : `Round ${state.currentRound}`);

    setText(
      "questionCounter",
      `Question ${state.currentQuestionIndex + 1}/${state.currentQuestions.length}`
    );

    setText("scoreNumber", state.score);
    setText("categoryIndicator", getCategoryName());

    const questionText = getText(
      question.question,
      question.question_rw,
      question.question_fr
    );

    setText("questionText", questionText);

    const image = $("questionImage");

    if (image) {
      image.onerror = null;

      if (question.image) {
        image.src = question.image;
        image.alt = questionText;
        image.style.display = "block";

        image.onerror = () => {
          image.style.display = "none";
          image.removeAttribute("src");
        };
      } else {
        image.style.display = "none";
        image.removeAttribute("src");
      }
    }

    const container = $("optionsContainer");

    if (!container) {
      console.error("Missing #optionsContainer in index.html.");
      return;
    }

    container.replaceChildren();

    const options = getSavedOptionOrder(question);

    options.forEach((option, displayIndex) => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "option";

      const label = document.createElement("strong");
      label.textContent = `${LETTERS[displayIndex]}. `;

      const text = document.createElement("span");
      text.textContent = getText(option.en, option.rw, option.fr);

      button.append(label, text);

      if (state.selectedOption === option.originalIndex) {
        button.classList.add("selected");
      }

      if (state.submitted) {
        button.disabled = true;

        if (option.originalIndex === question.answerIndex) {
          button.classList.add("correct");
        }

        if (
          option.originalIndex === state.selectedOption &&
          state.selectedOption !== question.answerIndex
        ) {
          button.classList.add("wrong");
        }
      } else {
        button.addEventListener("click", () => {
          selectAnswer(option.originalIndex);
        });
      }

      container.appendChild(button);
    });

    const progress = (
      (state.currentQuestionIndex + 1) /
      state.currentQuestions.length
    ) * 100;

    const fill = $("progressFill");
    const track = $("progressTrack");

    if (fill) {
      fill.style.width = `${progress}%`;
    }

    if (track) {
      track.setAttribute(
        "aria-valuenow",
        String(Math.round(progress))
      );
    }

    setText("timer", state.timer);

    updateSubmitButton();

    if (state.submitted) {
      showSubmittedAnswer();
    } else {
      hideElement("answerFeedback");
      hideElement("explanation");
      hideElement("nextQuestionBtn");

      setText("answerFeedback", "");
      setText("explanation", "");
    }

    saveSession();
  }

  /* =====================================================
     19. SELECT ANSWER
  ===================================================== */

  function selectAnswer(index) {
    if (state.submitted || state.roundFinished) return;

    if (!Number.isInteger(index) || index < 0 || index > 3) {
      return;
    }

    state.selectedOption = index;

    renderQuestion();
    saveSession();
  }

  function updateSubmitButton() {
    const button = $("submitAnswerBtn");
    if (!button) return;

    button.disabled =
      state.submitted ||
      state.selectedOption === null;

    button.textContent = state.language === "rw"
      ? "Ohereza igisubizo"
      : state.language === "fr" ? "Valider la réponse" : "Submit Answer";
  }

  /* =====================================================
     20. ANSWER RECORD
  ===================================================== */

  function createAnswerRecord(question, selectedOption, correct) {
    return {
      id: question.id,
      category: state.mode,

      question: question.question,
      question_rw: question.question_rw,
      question_fr: question.question_fr,

      options: [...question.options],
      options_rw: [...question.options_rw],
      options_fr: [...(question.options_fr || [])],

      answerIndex: question.answerIndex,
      selectedOption,
      correct,

      explanation: question.explanation,
      explanation_rw: question.explanation_rw,
      explanation_fr: question.explanation_fr
    };
  }

  /* =====================================================
     21. SUBMIT ANSWER
  ===================================================== */

  function submitAnswer() {
    if (state.submitted || state.roundFinished) return;

    const question = getCurrentQuestion();
    if (!question) return;

    if (state.selectedOption === null) {
      const feedback = $("answerFeedback");

      if (feedback) {
        feedback.textContent = state.language === "rw"
          ? "Banza uhitemo igisubizo."
          : "Please select an answer first.";

        showElement("answerFeedback");
      }

      return;
    }

    state.submitted = true;

    const correct =
      state.selectedOption === question.answerIndex;

    if (correct) {
      state.score += CONFIG.POINTS_PER_CORRECT;
      state.correctAnswers++;
    }

    const record = createAnswerRecord(
      question,
      state.selectedOption,
      correct
    );

    const existingIndex = state.answers.findIndex(
      answer => answer.id === question.id
    );

    if (existingIndex >= 0) {
      state.answers[existingIndex] = record;
    } else {
      state.answers.push(record);
    }

    stopTimer();
    renderQuestion();
    showSubmittedAnswer();
    saveSession();
  }

  /* =====================================================
     22. ANSWER FEEDBACK
  ===================================================== */

  function showSubmittedAnswer() {
    const question = getCurrentQuestion();
    if (!question) return;

    const correct =
      state.selectedOption === question.answerIndex;

    const feedback = $("answerFeedback");

    if (feedback) {
      if (state.selectedOption === -1) {
        feedback.textContent = state.language === "rw"
          ? "Igihe cyarangiye! Nta gisubizo wahisemo."
          : "Time is up! No answer was selected.";
      } else if (state.language === "rw") {
        feedback.textContent = correct
          ? "✅ Igisubizo ni cyo! +10 amanota."
          : "❌ Igisubizo si cyo.";
      } else {
        feedback.textContent = correct
          ? "✅ Correct answer! +10 points."
          : "❌ Incorrect answer.";
      }

      showElement("answerFeedback");
    }

    const explanation = getText(
      question.explanation,
      question.explanation_rw,
      question.explanation_fr
    );

    const explanationElement = $("explanation");

    if (explanationElement) {
      explanationElement.textContent = explanation
        ? `${state.language === "rw" ? "Ibisobanuro" : state.language === "fr" ? "Explication" : "Explanation"}: ${explanation}`
        : "";

      if (explanation) {
        showElement("explanation");
      } else {
        hideElement("explanation");
      }
    }

    setDisabled("submitAnswerBtn", true);
    showElement("nextQuestionBtn", "inline-block");

    const nextButton = $("nextQuestionBtn");

    if (nextButton) {
      nextButton.textContent =
        state.currentQuestionIndex + 1 >= state.currentQuestions.length
          ? (
              state.language === "rw"
                ? "Reba amanota"
                : "See Results"
            )
          : (
              state.language === "rw"
                ? "Ikibazo gikurikira →"
                : "Next Question →"
            );
    }
  }

  /* =====================================================
     23. NEXT QUESTION
  ===================================================== */

  function nextQuestion() {
    if (!state.submitted) return;

    if (
      state.currentQuestionIndex + 1 >=
      state.currentQuestions.length
    ) {
      finishRound();
      return;
    }

    state.currentQuestionIndex++;
    state.selectedOption = null;
    state.submitted = false;
    state.timer = getRoundTime();

    renderQuestion();
    startTimer();
  }

  /* =====================================================
     24. TIMER
  ===================================================== */

  function startTimer() {
    stopTimer();

    if (state.submitted || state.roundFinished) return;

    if (state.timer <= 0) {
      handleTimeExpired();
      return;
    }

    setText("timer", state.timer);

    const timerBox = $("timerBox");

    if (timerBox) {
      timerBox.classList.toggle(
        "warning",
        state.timer <= 10
      );
    }

    state.timerInterval = window.setInterval(() => {
      if (state.submitted || state.roundFinished) {
        stopTimer();
        return;
      }

      state.timer--;

      setText("timer", state.timer);

      if (timerBox) {
        timerBox.classList.toggle(
          "warning",
          state.timer <= 10
        );
      }

      saveSession();

      if (state.timer <= 0) {
        stopTimer();
        handleTimeExpired();
      }
    }, 1000);
  }

  function stopTimer() {
    if (state.timerInterval !== null) {
      window.clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function handleTimeExpired() {
    if (state.submitted || state.roundFinished) return;

    const question = getCurrentQuestion();

    if (!question) {
      finishRound();
      return;
    }

    state.selectedOption = -1;
    state.submitted = true;

    const record = createAnswerRecord(
      question,
      -1,
      false
    );

    const existingIndex = state.answers.findIndex(
      answer => answer.id === question.id
    );

    if (existingIndex >= 0) {
      state.answers[existingIndex] = record;
    } else {
      state.answers.push(record);
    }

    renderQuestion();
    showSubmittedAnswer();
    saveSession();
  }

  /* =====================================================
     25. NEXT ROUND BUTTON
  ===================================================== */

  function updateNextRoundButton(passed) {
    const button = $("nextRoundBtn");
    if (!button) return;

    const totalRounds = getTotalRounds(state.mode);

    const completed =
      state.progress[state.mode].completedRounds;

    const hasNextRound =
      Boolean(passed) &&
      completed.includes(state.currentRound) &&
      totalRounds > 0;

    button.hidden = !hasNextRound;
    button.style.display = hasNextRound
      ? "inline-block"
      : "none";

    button.disabled = !hasNextRound;

    if (!hasNextRound) return;

    const isLastRound =
      state.currentRound >= totalRounds;

    const nextRound = isLastRound
      ? 1
      : state.currentRound + 1;

    button.textContent = isLastRound
      ? (
          state.language === "rw"
            ? "🔄 Tangira bundi bushya — Round 1"
            : "🔄 Start New Cycle — Round 1"
        )
      : (
          state.language === "rw"
            ? `🔓 Komeza kuri Round ${nextRound} →`
            : `🔓 Continue to Round ${nextRound} →`
        );

    button.setAttribute(
      "aria-label",
      isLastRound
        ? "Start a new quiz cycle"
        : `Continue to Round ${nextRound}`
    );
  }

  /* =====================================================
     26. FINISH ROUND
  ===================================================== */

  function finishRound() {
    if (state.roundFinished) return;

    state.roundFinished = true;
    stopTimer();

    const total = state.currentQuestions.length;

    if (!total) {
      goHome();
      return;
    }

    const percentage = Math.round(
      (state.correctAnswers / total) * 100
    );

    const passed =
      percentage >= CONFIG.PASS_PERCENTAGE;

    const category = state.mode;
    const progress = state.progress[category];

    if (passed) {
      if (!progress.completedRounds.includes(state.currentRound)) {
        progress.completedRounds.push(state.currentRound);
        progress.completedRounds.sort((a, b) => a - b);
      }
    } else {
      /*
        Failed rounds release their question IDs.
        The player can retry without consuming another set
        of questions from the next round.
      */

      releaseQuestions(state.currentQuestions, category);
    }

    progress.bestScore = Math.max(
      progress.bestScore,
      state.score
    );

    /*
      Total Score includes every completed attempt.
      Best Score stores the highest single-round score.
    */

    progress.totalScore += state.score;

    /*
      Only a completed round becomes the latest review.
    */

    state.latestReview[category] = [...state.answers];

    saveProgress();
    clearSession();

    updateHome();
    updateRounds();
    updateReviewButton();
    updateNextRoundButton(passed);

    const stars = percentage >= 90
      ? "⭐⭐⭐"
      : percentage >= 70
        ? "⭐⭐"
        : percentage >= 40
          ? "⭐"
          : "☆";

    setText(
      "resultTitle",
      passed
        ? (
            state.language === "rw"
              ? "Urakoze! Watsinze!"
              : "Congratulations! You Passed!"
          )
        : (
            state.language === "rw"
              ? "Round irarangiye"
              : "Round Complete"
          )
    );

    setText(
      "resultScore",
      state.language === "rw"
        ? `Amanota yawe: ${state.score}`
        : `Your score: ${state.score}`
    );

    setText("resultPercentage", `${percentage}%`);

    const isLastRound =
      state.currentRound >= getTotalRounds(category);

    let resultMessage;

    if (passed && isLastRound) {
      resultMessage = state.language === "rw"
        ? `Watsinze Round ya nyuma! ${stars} Ushobora gutangira Cycle nshya.`
        : `You passed the final round! ${stars} You can start a new cycle.`;
    } else if (passed) {
      resultMessage = state.language === "rw"
        ? `Wujuje amanota akenewe. ${stars} Ushobora gukomeza.`
        : `You reached the pass mark. ${stars} You can continue.`;
    } else {
      resultMessage = state.language === "rw"
        ? `Ongera ugerageze kugira ngo ugere kuri 70%. ${stars}`
        : `Try again to reach the 70% pass mark. ${stars}`;
    }

    setText("resultMessage", resultMessage);

    const retryButton = $("retryRoundBtn");

    if (retryButton) {
      retryButton.textContent = state.language === "rw"
        ? "Ongera ukine"
        : "Play Again";

      showElement("retryRoundBtn", "inline-block");
    }

    showScreen("resultScreen");
  }

  /* =====================================================
     27. RETRY ROUND
  ===================================================== */

  function retryRound() {
    const questions = state.currentQuestions.map(question => {
      const copy = { ...question };
      delete copy._displayOptions;
      return copy;
    });

    if (!questions.length) {
      showError("There is no round available to retry.");
      goHome();
      return;
    }

    state.setupConfirmed = true;

    startRound(state.currentRound, questions);
  }

  /* =====================================================
     28. CONTINUE TO NEXT ROUND / NEW CYCLE
  ===================================================== */

  function continueToNextRound() {
    if (!state.roundFinished) return;

    const category = state.mode;
    const progress = state.progress[category];
    const totalRounds = getTotalRounds(category);

    if (totalRounds <= 0) {
      showError(
        state.language === "rw"
          ? "Nta rounds zihari muri iki cyiciro."
          : "There are no rounds available in this category."
      );
      return;
    }

    const percentage = state.currentQuestions.length
      ? Math.round(
          (state.correctAnswers /
            state.currentQuestions.length) * 100
        )
      : 0;

    if (percentage < CONFIG.PASS_PERCENTAGE) {
      showError(
        state.language === "rw"
          ? "Ugomba kubona nibura 70% kugira ngo ukomeze."
          : "You must score at least 70% to continue."
      );
      return;
    }

    if (!progress.completedRounds.includes(state.currentRound)) {
      showError(
        state.language === "rw"
          ? "Banza urangize round iriho."
          : "Complete the current round first."
      );
      return;
    }

    const isLastRound =
      state.currentRound >= totalRounds;

    if (isLastRound) {
      /*
        Start a new cycle.
        Best Score and Total Score are preserved.
      */

      progress.completedRounds = [];
      progress.usedQuestionIds = [];

      saveProgress();

      state.setupConfirmed = true;

      updateHome();
      updateRounds();
      updateReviewButton();

      showMessage(
        state.language === "rw"
          ? "🔄 Watangiye cycle nshya! Komeza wige."
          : "🔄 A new cycle has started! Keep learning."
      );

      startRound(1);
      return;
    }

    const nextRound = state.currentRound + 1;

    if (getUnlockedRound(category) !== nextRound) {
      showError(
        state.language === "rw"
          ? "Round ikurikira ntirafungurwa neza. Ongera ugenzure progress."
          : "The next round is not unlocked correctly. Please check your progress."
      );
      return;
    }

    state.setupConfirmed = true;
    startRound(nextRound);
  }

  function startFromHome() {
    if (!state.loaded) {
      showError(
        state.language === "rw"
          ? "Tegereza ibibazo bibanze gupakirwa."
          : "Please wait for questions to finish loading."
      );
      return;
    }

    if (!state.setupConfirmed) {
      showError(
        state.language === "rw"
          ? "Banza wemeze ururimi n'icyiciro wahisemo."
          : "Please confirm your language and category first."
      );
      return;
    }

    const totalRounds = getTotalRounds(state.mode);

    if (totalRounds <= 0) {
      showError(
        state.language === "rw"
          ? "Nta bibazo biri muri iki cyiciro."
          : "There are no questions in this category."
      );
      return;
    }

    const unlockedRound = getUnlockedRound(state.mode);

    /*
      If all rounds were completed, Start begins a new cycle.
    */

    if (unlockedRound > totalRounds) {
      state.progress[state.mode].completedRounds = [];
      state.progress[state.mode].usedQuestionIds = [];

      saveProgress();
      updateHome();
      updateRounds();

      startRound(1);
      return;
    }

    startRound(unlockedRound);
  }

  /* =====================================================
     29. REVIEW ANSWERS
  ===================================================== */

  function getReviewAnswers() {
    /*
      Review only the latest completed round.
      An unfinished session must not replace that review.
    */

    return state.latestReview[state.mode] || [];
  }

  function showReview() {
    stopTimer();

    const container = $("reviewContainer");
    if (!container) return;

    container.replaceChildren();

    const answers = getReviewAnswers();

    if (!answers.length) {
      const message = document.createElement("p");

      message.textContent = state.language === "rw"
        ? "Nta bisubizo byo gusubiramo biraboneka. Banza urangize round."
        : "No answers to review yet. Complete a quiz round first.";

      container.appendChild(message);
      showScreen("reviewScreen");
      return;
    }

    answers.forEach((answer, index) => {
      const item = document.createElement("article");
      item.className = "review-item";

      const title = document.createElement("h3");

      title.textContent =
        `${index + 1}. ${getText(
          answer.question,
          answer.question_rw,
          answer.question_fr
        )}`;

      item.appendChild(title);

      const options = Array.isArray(answer.options)
        ? answer.options
        : [];

      const rwOptions = Array.isArray(answer.options_rw)
        ? answer.options_rw
        : options;

      options.forEach((option, optionIndex) => {
        const paragraph = document.createElement("p");

        paragraph.textContent =
          `${LETTERS[optionIndex]}. ${getText(
            option,
            rwOptions[optionIndex],
            answer.options_fr?.[optionIndex]
          )}`;

        if (optionIndex === answer.answerIndex) {
          paragraph.classList.add("correct-text");
          paragraph.textContent += " ✓";
        }

        if (
          optionIndex === answer.selectedOption &&
          !answer.correct
        ) {
          paragraph.classList.add("wrong-text");

          paragraph.textContent +=
            state.language === "rw"
              ? " — Igisubizo wahisemo"
              : " — Your answer";
        }

        item.appendChild(paragraph);
      });

      const result = document.createElement("p");

      result.className = answer.correct
        ? "correct-text"
        : "wrong-text";

      if (answer.selectedOption === -1) {
        result.textContent = state.language === "rw"
          ? "Igihe cyarangiye; nta gisubizo wahisemo."
          : "Time expired; no answer was selected.";
      } else {
        result.textContent = answer.correct
          ? (
              state.language === "rw"
                ? "Igisubizo cyawe ni cyo."
                : "Your answer was correct."
            )
          : (
              state.language === "rw"
                ? "Igisubizo cyawe si cyo."
                : "Your answer was incorrect."
            );
      }

      item.appendChild(result);

      const explanationText = getText(
        answer.explanation,
        answer.explanation_rw,
        answer.explanation_fr
      );

      if (explanationText) {
        const explanation = document.createElement("p");

        explanation.textContent =
          `${state.language === "rw" ? "Ibisobanuro" : state.language === "fr" ? "Explication" : "Explanation"}: ${explanationText}`;

        item.appendChild(explanation);
      }

      container.appendChild(item);
    });

    showScreen("reviewScreen");
  }

  function updateReviewButton() {
    const button = $("reviewAnswersBtn");
    if (!button) return;

    const hasAnswers =
      (state.latestReview[state.mode] || []).length > 0;

    button.hidden = !hasAnswers;
  }

  /* =====================================================
     30. ROUNDS SCREEN
  ===================================================== */

  function updateRounds() {
    const category = state.mode;
    const total = getTotalRounds(category);
    const progress = state.progress[category];
    const completed = progress.completedRounds;
    const unlocked = getUnlockedRound(category);

    const container = $("roundsContainer");
    if (!container) return;

    container.replaceChildren();

    const description = document.createElement("p");

    description.textContent =
      `${getCategoryName(category)} • ${total} rounds available`;

    container.appendChild(description);

    const summary = document.createElement("div");
    summary.className = "summary";

    const cycleFinished =
      total > 0 && unlocked > total;

    summary.textContent =
      state.language === "rw"
        ? cycleFinished
          ? `Cycle irarangiye: ${total} / ${total} • Ushobora gutangira bundi bushya.`
          : `Rounds warangije: ${completed.length} / ${total} • Round ifunguye: ${unlocked}`
        : cycleFinished
          ? `Cycle completed: ${total} / ${total} • You can start again.`
          : `Completed rounds: ${completed.length} / ${total} • Unlocked round: ${unlocked}`;

    container.appendChild(summary);

    if (!total) {
      const message = document.createElement("p");

      message.textContent = state.language === "rw"
        ? "Nta bibazo biri muri iki cyiciro."
        : "No questions are available in this category.";

      container.appendChild(message);
      return;
    }

    if (cycleFinished) {
      const completedMessage = document.createElement("p");

      completedMessage.textContent = state.language === "rw"
        ? "🎉 Warangije rounds zose! Subira kuri Home utangize cycle nshya."
        : "🎉 You completed all rounds! Return Home to start a new cycle.";

      container.appendChild(completedMessage);
    }

    for (let round = 1; round <= total; round++) {
      const isCompleted = completed.includes(round);
      const isUnlocked = round === unlocked;

      const button = document.createElement("button");

      button.type = "button";
      button.className = "option";

      if (isCompleted) {
        button.classList.add("correct");
      }

      if (!isUnlocked || isCompleted) {
        button.disabled = true;
        button.style.opacity = "0.5";
      }

      const title = document.createElement("strong");
      title.textContent = `Round ${round}`;

      const status = document.createElement("span");

      status.textContent = isCompleted
        ? (
            state.language === "rw"
              ? " — Yarangiye ✓"
              : " — Completed ✓"
          )
        : isUnlocked
          ? (
              state.language === "rw"
                ? " — Ifunguye ▶"
                : " — Unlocked ▶"
            )
          : (
              state.language === "rw"
                ? " — Ifunze 🔒"
                : " — Locked 🔒"
            );

      button.append(title, status);

      if (isUnlocked) {
        button.addEventListener("click", () => {
          state.setupConfirmed = true;
          startRound(round);
        });
      }

      container.appendChild(button);
    }
  }

  function openRounds() {
    updateRounds();
    showScreen("roundsScreen");
  }

  /* =====================================================
     31. SETTINGS AND MUSIC
  ===================================================== */

  function openSettings() {
    updateMusicSettings();
    showScreen("settingsScreen");
  }

  function updateMusicSettings() {
    const enabled = window.quizMasterMusic
      ? window.quizMasterMusic.isEnabled()
      : storageGet(CONFIG.STORAGE.MUSIC, "false") === "true";

    const button = $("musicToggleBtn");

    if (button) {
      button.textContent = enabled
        ? "🔊 Music On"
        : "🔇 Music Off";

      button.setAttribute("aria-pressed", String(enabled));
    }
  }

  /* =====================================================
     32. RESET PROGRESS
  ===================================================== */

  function resetProgress() {
    const confirmed = window.confirm(
      state.language === "rw"
        ? "Urashaka gusiba amanota na progress byawe byose?"
        : "Are you sure you want to reset all quiz progress?"
    );

    if (!confirmed) return;

    stopTimer();

    state.progress = createEmptyProgress();

    state.latestReview = {
      traffic: []
    };

    state.answers = [];
    state.score = 0;
    state.correctAnswers = 0;
    state.currentQuestions = [];
    state.currentQuestionIndex = 0;
    state.selectedOption = null;
    state.submitted = false;
    state.roundFinished = false;

    clearSession();
    saveProgress();

    updateHome();
    updateRounds();
    updateReviewButton();

    showMessage(
      state.language === "rw"
        ? "Watangiye progress nshya."
        : "Your progress has been reset."
    );
  }

  /* =====================================================
     33. EVENT LISTENERS
  ===================================================== */

  function bindEvents() {
    $("retryQuestionsBtn")?.addEventListener("click", () => {
      if (!state.loading) loadQuestions();
    });

    document.querySelectorAll(".language-btn").forEach(button => {
      button.addEventListener("click", () => {
        chooseLanguage(button.dataset.language);
      });
    });

    document.querySelectorAll(".mode-btn").forEach(button => {
      button.addEventListener("click", () => {
        chooseMode(button.dataset.mode);
      });
    });

    $("confirmSetupBtn")?.addEventListener(
      "click",
      confirmSetup
    );

    $("startBtn")?.addEventListener(
      "click",
      startFromHome
    );

    $("continueBtn")?.addEventListener(
      "click",
      continueQuiz
    );

    $("submitAnswerBtn")?.addEventListener(
      "click",
      submitAnswer
    );

    $("nextQuestionBtn")?.addEventListener(
      "click",
      nextQuestion
    );

    $("quizHomeBtn")?.addEventListener("click", goHome);
    $("resultHomeBtn")?.addEventListener("click", goHome);
    $("reviewHomeBtn")?.addEventListener("click", goHome);
    $("roundsHomeBtn")?.addEventListener("click", goHome);
    $("settingsHomeBtn")?.addEventListener("click", goHome);

    $("retryRoundBtn")?.addEventListener(
      "click",
      retryRound
    );

    $("nextRoundBtn")?.addEventListener(
      "click",
      continueToNextRound
    );

    $("quizReviewBtn")?.addEventListener(
      "click",
      showReview
    );

    $("reviewAnswersBtn")?.addEventListener(
      "click",
      showReview
    );

    $("roundsBtn")?.addEventListener(
      "click",
      openRounds
    );

    $("settingsBtn")?.addEventListener(
      "click",
      openSettings
    );

    $("musicMenuBtn")?.addEventListener(
      "click",
      openSettings
    );

    /*
      Timer pauses while the app is hidden.
      It resumes with the remaining time when visible again.
    */

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopTimer();
        saveSession();
      } else if (
        $("quizScreen")?.classList.contains("active") &&
        !state.submitted &&
        !state.roundFinished
      ) {
        startTimer();
      }
    });

    window.addEventListener("beforeunload", () => {
      stopTimer();
      saveSession();
    });
  }

  /* =====================================================
     34. INITIALIZE
  ===================================================== */

  function initialize() {
    loadSavedState();

    state.setupConfirmed = false;

    bindEvents();

    updateChoiceButtons();
    updateHome();
    updateRounds();
    updateReviewButton();
    updateSetupButtons();
    updateMusicSettings();

    loadQuestions();
  }

  /* =====================================================
     35. PUBLIC DEBUG API
  ===================================================== */

  window.QuizMaster = {
    reloadQuestions: loadQuestions,

    getDiagnostics() {
      return JSON.parse(
        JSON.stringify(state.diagnostics)
      );
    },

    getQuestions() {
      return state.questions.map(question => ({
        ...question
      }));
    },

    getState() {
      return {
        language: state.language,
        mode: state.mode,
        loaded: state.loaded,
        loading: state.loading,

        questionCount: state.questions.length,

        trafficCount: getCategoryQuestions("traffic").length,

        currentRound: state.currentRound,
        currentQuestionIndex: state.currentQuestionIndex,

        score: state.score,
        correctAnswers: state.correctAnswers,

        setupConfirmed: state.setupConfirmed,
        roundFinished: state.roundFinished,

        completedTrafficRounds: [
          ...state.progress.traffic.completedRounds
        ],

        trafficBestScore: state.progress.traffic.bestScore,

        trafficTotalScore: state.progress.traffic.totalScore,

        trafficUsedQuestions:
          state.progress.traffic.usedQuestionIds.length,

      };
    },

    resetProgress
  };

  /* =====================================================
     36. START APPLICATION
  ===================================================== */

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );
  } else {
    initialize();
  }

})();
