# KinyPet – Project Guidelines

## Project Overview

KinyPet is a mobile application for managing pets, medical records,
medical attachments, and veterinary appointments.

The application uses:

- React Native
- Expo
- JavaScript (JSX)
- React Navigation
- Supabase
- AsyncStorage
- npm

Prioritize mobile-first design, performance, maintainability,
and cross-platform compatibility.

## Project Structure

- `assets/` – application images, icons, and splash screen assets
- `src/components/` – reusable UI components
- `src/constants/` – shared colors and application constants
- `src/context/` – authentication and session management
- `src/navigation/` – application navigators
- `src/screens/` – application screens
- `src/services/` – Supabase and storage services
- `src/utils/` – reusable utility functions

## Expo Compatibility

Before changing Expo or React Native APIs:

1. Check the installed Expo SDK version in `package.json`.
2. Consult the matching official Expo documentation.
3. Verify compatibility before adding or updating dependencies.

Use `npx expo install` for Expo-compatible native dependencies.

## Commands

```bash
npm install
npm start
npm run android
npm run ios
npm run lint
npx expo-doctor
npx expo install --check
```

Run lint and test affected functionality before completing changes.

Do not use forced dependency updates without checking compatibility.

## Navigation

- Use React Navigation.
- Keep navigator definitions in `src/navigation/`.
- Use stack and bottom tab navigators.
- Keep screens in `src/screens/`.
- Pass record IDs through route parameters.
- Preserve authentication-based navigation.
- Do not introduce Expo Router.

## Backend and Authentication

- Use Supabase for authentication, database operations, and file storage.
- Keep authentication state in AuthContext.
- Preserve session persistence.
- Respect Row Level Security policies.
- Scope user-specific database operations to the authenticated user.
- Never expose service role keys or private credentials.
- Keep local environment files out of version control.

## Code Quality

- Use JavaScript and JSX.
- Use functional components and React hooks.
- Reuse shared components and utility functions.
- Avoid unnecessary code duplication.
- Keep loading, error, and empty states.
- Preserve form validation and keyboard handling.
- Keep meaningful error logging.
- Avoid unnecessary dependencies and refactoring.

## Date and Time Handling

Use the shared functions in `src/utils/dateUtils.js`.

- Database dates: YYYY-MM-DD
- Display dates: DD.MM.YYYY
- Database times: HH:mm:ss
- Display times: HH:mm

Preserve local date and time handling.

## Design Guidelines

- Use the shared colors from `src/constants/colors.js`.
- Maintain consistent spacing, typography, and border radii.
- Reuse existing UI components.
- Preserve the application's lavender and sage green visual identity.
- Support safe areas and mobile keyboard interactions.
- Keep animations lightweight and purposeful.

## Native Features

Preserve the existing native functionality:

- Camera and image selection
- Pet photo uploads
- Medical document selection
- Native date and time pickers

Handle permissions, cancellation, and errors appropriately.

## Building and Deployment

Use EAS for Android application builds.

- Check Expo SDK compatibility before building.
- Configure required environment variables.
- Keep native configuration in `app.json` and config plugins.
- Test the installed Android APK before release.
- Verify authentication, navigation, CRUD operations,
  file uploads, and native features.

## Development Rules

- Preserve existing working functionality.
- Avoid unrelated changes.
- Test changes incrementally.
- Keep commits meaningful and descriptive.
- Do not commit generated files, local IDE settings,
  dependencies, or private credentials.
