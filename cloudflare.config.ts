import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "personal-react-site",
		compatibilityDate: "2025-04-01",
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "./src/worker/index.ts",
		observability: {
			enabled: true,
		},
		assets: {
			notFoundHandling: "single-page-application",
		},
		domains: [
			"holdenvail.com",
		],
	},
});
