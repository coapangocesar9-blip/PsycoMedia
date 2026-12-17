function buildScript({ topic, angle = "", duration = 60 }) {
  if (!topic || topic.trim().length < 8) {
    throw new Error("El tema debe tener al menos 8 caracteres.");
  }

  const title = topic.trim();

  return {
    title,
    hook: `¿Alguna vez te has preguntado qué hay detrás de ${title.toLowerCase()}?`,
    body: [
      `Para comprender ${title.toLowerCase()}, primero debemos evitar las conclusiones apresuradas.`,
      angle ? `Un enfoque interesante para explorar es: ${angle}.` :
        "El contexto, las experiencias y las circunstancias pueden cambiar la explicación de una conducta.",
      "Una conducta aislada no basta para definir la personalidad ni las intenciones de una persona."
    ].join("\n\n"),
    closing: "Comprender el comportamiento humano requiere observar, cuestionar y reflexionar. ¿Qué opinas?",
    duration: Math.min(120, Math.max(30, Number(duration) || 60)),
    note: "Borrador de plantilla. Requiere investigación, fuentes y revisión antes de publicar."
  };
}

module.exports = { buildScript };
