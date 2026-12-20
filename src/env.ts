import { defineEnvVars } from "@sveltejs/kit/env";

export const variables = defineEnvVars({
  BASE_URL: { public: false },
  BRIDGE_BASE_URL: { public: false },
  DEFAULT_IMAGE_URL: { public: true },
});
