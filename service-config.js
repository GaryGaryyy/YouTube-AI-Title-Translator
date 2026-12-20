// Unpacked builds have different IDs. Only the store installation is enrolled
// in the production service. Local integration tests use a separate origin.
globalThis.TRANSLATOR_SERVICE = globalThis.chrome?.runtime?.id === "bhajnflcikmidmdalnjhknillnkaojhk"
    ? "https://youtube-title-translator-insights.garyzhang345.workers.dev" : "";
