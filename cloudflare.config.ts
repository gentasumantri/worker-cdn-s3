import { bindings, defineConfig } from "cf/config"

const fromShell = (name: string) => {
  const value = process.env[name]
  return value ? bindings.text(value) : undefined
}

export default defineConfig({
  worker: {
    name: process.env.WORKER_NAME || "worker-cdn-s3",
    compatibilityDate: "2025-01-01",
    entrypoint: "src/index.js",
    workersDev: false,
    previewUrls: false,
    env: {
      STORAGE_ACCESS_KEY_ID: fromShell("STORAGE_ACCESS_KEY_ID"),
      STORAGE_REGION: fromShell("STORAGE_REGION"),
      STORAGE_HOSTNAME: fromShell("STORAGE_HOSTNAME"),
      PUBLIC_PATH_PREFIX: fromShell("PUBLIC_PATH_PREFIX"),
      PUBLIC_CACHE_TTL: fromShell("PUBLIC_CACHE_TTL"),
      STORAGE_SECRET_ACCESS_KEY: process.env.PUBLIC_PATH_PREFIX ? bindings.secret() : undefined,
    },
    observability: {
      enabled: false,
      headSamplingRate: 1,
      logs: {
        enabled: true,
        headSamplingRate: 1,
        persist: true,
        // Captures full request URLs, including SigV4 query params on the passthrough route.
        // Set to false if log access is broader than the signature-replay window you accept.
        invocationLogs: true,
      },
      traces: {
        enabled: true,
        persist: true,
        headSamplingRate: 1,
      },
    },
  },
})
