// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const site = process.env.DOCS_SITE_URL ?? 'https://frankhildebrandt.github.io';
const base = process.env.DOCS_BASE_PATH ?? '/sort-my-bookmarks';

// https://astro.build/config
export default defineConfig({
	site,
	base,
	integrations: [
		starlight({
			title: 'sort-my-bookmarks',
			description: 'Benutzer- und Entwicklerdokumentation für die Browser-Erweiterung sort-my-bookmarks.',
			tagline: 'Dokumentation für Nutzung, Betrieb und Weiterentwicklung.',
			editLink: {
				baseUrl: 'https://github.com/frankhildebrandt/sort-my-bookmarks/edit/main/docs/src/content/docs/',
			},
			locales: {
				root: { label: 'Deutsch', lang: 'de' },
				en: { label: 'English', lang: 'en' },
			},
			defaultLocale: 'root',
			disable404Route: true,
			sidebar: [
				{
					label: 'Start',
					translations: { en: 'Start' },
					slug: 'index',
				},
				{
					label: 'Benutzer',
					translations: { en: 'Users' },
					autogenerate: { directory: 'users' },
				},
				{
					label: 'Entwickler',
					translations: { en: 'Developers' },
					autogenerate: { directory: 'developers' },
				},
			],
		}),
	],
});
