/**
 * {@link https://cspell.org/configuration/document-settings/} Documentation
 * @type {import('cspell').Settings}
 */
module.exports = {
    version: '0.2',
    language: 'en',
    ignorePaths: [
        'oxlint.config.mts',
        '*.d.ts',
        '*.svg',
        '*.env',
        '*.env.*',
        '*.gitignore',
        '**/.husky/**',
        '**/.devcontainer/**',
        '.github/**',
        '.git/**',
        'data/**',
    ],
    ignoreWords: ['oxlint', 'oxfmt', 'tsgolint'],
    words: [
        'cspell',
        'devcontainer',
        'camelcase',
        'gitmojis',
        'lintstagedrc',
        'discogs',
        'wantlist',
        'zwnj',
        'catno',
        'versionlens',
        'kirian',
        'caumes',
        'COLLECTIONVSWANTLIST',
        'vcentered',
        'fullwidth',
        'adduser',
    ],
}
