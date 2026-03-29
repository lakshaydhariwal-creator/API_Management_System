# Vite + React

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.org/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc/README.md) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top level `files` to include the `.ts` extension
- Install [eslint-plugin-react-hooks](https://www.npmjs.com/package/eslint-plugin-react-hooks) and [eslint-plugin-react-refresh](https://www.npmjs.com/package/eslint-plugin-react-refresh)
- Replace `tseslint.configs.recommended` to `tseslint.configs.recommendedTypeChecked` or `tseslint.configs.strictTypeChecked`
- Optionally add `...tseslint.configs.stylisticTypeChecked`
- Install [eslint-plugin-react](https://www.npmjs.com/package/eslint-plugin-react) and [eslint-plugin-react-hooks](https://www.npmjs.com/package/eslint-plugin-react-hooks)
- Add `parser: '@typescript-eslint/parser'` under `parserOptions` in the configuration
- Add `parserOptions.project` with the path to your `tsconfig.json`

## Local development

1. `npm install`
2. `npm run dev`
3. Open `http://localhost:5173`

## Debug in VS Code

1. Open Run and Debug panel
2. Select `Run Vite React App`
3. Press F5

> If VS Code asks about "Plain Text" debugging, that means a non-js file is focused; switch to `src/main.jsx` or `src/App.jsx` first and retry.