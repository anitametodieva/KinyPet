<div align="center">

<img src="./assets/icon.png" alt="KinyPet Logo" width="120" />

# KinyPet

### Everything your pet needs, in one place.

A mobile pet care management application.

**SoftUni — React Native Regular Exam Project | December 2026**

</div>

---

## Download APK

[Download KinyPet v1.0.0 — Android APK](https://expo.dev/accounts/anita.metodieva/projects/KinyPet/builds/80527ad9-f2e8-4ad9-8100-52c486c1d26e)

## Tech Stack

- React Native & Expo (SDK 58)
- JavaScript
- React Navigation
- React Context API
- Supabase — Authentication, PostgreSQL Database and Storage
- AsyncStorage

## Installation & Setup

### Android APK

Download the APK, allow installation from unknown sources if required,
and install the application on an Android device.

The APK is preconfigured with a working Supabase backend.
No additional configuration or Expo account is required.
An internet connection is required to use the application.

### Local Development

Prerequisites: Node.js, npm and Expo Go or an Android/iOS emulator.

1. Clone the repository and open the project directory.

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory:

   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

4. Start the application:

   ```bash
   npx expo start
   ```

5. Scan the QR code with Expo Go or launch the application
   on an emulator.

Local development requires an internet connection and a Supabase
project configured with the required database tables, storage buckets,
authentication settings and Row Level Security policies.

The `.env` file is excluded from version control.

For testing without backend configuration, use the provided Android APK.

---

## Functional Guide

### 1. Project Overview

**Application Name:** KinyPet

**Category:** Pet Care & Health Management

**Main Purpose:**

KinyPet helps pet owners organize their pets' profiles, veterinary
appointments, medical records and documents in one place.
The application provides convenient access to important pet care
information through a personal user account.

### 2. User Access & Permissions

**Guest (Not Authenticated)**

- Welcome screen
- Login
- Registration
- Password recovery

**Authenticated User**

- Home dashboard
- Pet profiles and details
- Medical records and attachments
- Veterinary appointments
- Personal profile and account settings
- Create, edit and delete personal pet care records

Application records are restricted to their respective owners
through Supabase Row Level Security (RLS).

### 3. Authentication & Session Handling

1. On startup, the application checks for an existing Supabase session.
2. Unauthenticated users are directed to the authentication screens.
3. After successful authentication, users enter the main application.
4. On logout, the session is cleared and the authentication screens
   are displayed.

**Session Persistence:** Supabase Auth uses AsyncStorage to persist
the session and restore authentication after an application restart.

### 4. Navigation Structure

The root navigation switches between the authentication navigator
and the main navigator based on the user's session.

The main application uses five bottom tabs:

| Tab          | Purpose                                   |
| ------------ | ----------------------------------------- |
| Home         | Dashboard and quick actions               |
| My Pets      | Pet management                            |
| Medical      | Medical records and documents             |
| Appointments | Veterinary appointment management         |
| Profile      | Personal information and account settings |

Nested native stack navigators provide access to details,
creation, editing and account management screens.

### 5. List → Details Flow

Pet profiles, medical records and appointments are displayed
in interactive lists.

Selecting an item opens its corresponding details screen.
The item ID is passed through route parameters and used
to retrieve the selected record from Supabase.

### 6. Data Source & Backend

**Backend Type:** Real backend — Supabase.

- Supabase Auth handles user authentication.
- PostgreSQL stores application records.
- Supabase Storage stores pet photos, profile photos
  and medical attachments.
- Row Level Security restricts access to personal database records.
- Medical documents and profile photos use private storage
  with temporary signed URLs.
- Pet photos use public URLs.

### 7. Data Operations (CRUD)

| Operation | Implementation                                 |
| --------- | ---------------------------------------------- |
| Read      | Fetch pets, medical records and appointments   |
| Create    | Add new records through dedicated forms        |
| Update    | Edit existing records and appointment statuses |
| Delete    | Remove records with user confirmation          |

Data is refreshed after changes and when relevant screens
regain focus. Pull-to-refresh is also supported.

### 8. Forms & Validation

The application uses custom form validation and displays
feedback for invalid input.

Non-standard inputs include:

- Date and time pickers
- Selection controls
- Camera and image picker
- Document picker

Keyboard handling, scrollable forms and safe area layouts
improve usability on mobile devices.

### 9. Application Forms & Validation Rules

**Forms:**

- Login and Registration
- Forgot Password and Reset Password
- Add Pet and Edit Pet
- Add Medical Record and Edit Medical Record
- Add Appointment and Edit Appointment
- Edit Profile
- Change Password

**Validation Rules:**

| Field                         | Rules                                                           |
| ----------------------------- | --------------------------------------------------------------- |
| Full name                     | Required, minimum 2 characters                                  |
| Email                         | Required, valid email format                                    |
| Registration password         | Required, minimum 8 characters                                  |
| Confirm password              | Required, must match the password                               |
| Pet name                      | Required                                                        |
| Pet weight                    | Optional, must be a positive number if provided                 |
| Pet birth date                | Cannot be in the future                                         |
| Medical record date           | Cannot be in the future                                         |
| New appointment date and time | Cannot be in the past                                           |
| New password                  | Required, minimum 8 characters, different from current password |

### 10. Native Device Features

- **Camera:** Capture pet photos, profile photos and medical documents.
- **Image Picker:** Select existing images from the device gallery.
- **Document Picker:** Attach PDF documents and supported images
  to medical records.
- **Date & Time Pickers:** Select dates and appointment times
  using native controls.

Uploaded files are stored in Supabase Storage.

### 11. Typical User Flow

1. Register or log in to a personal account.
2. Create a pet profile and upload a photo.
3. Schedule a veterinary appointment.
4. Mark the appointment as completed.
5. Create a medical record and attach supporting documents.
6. Review and manage the pet's medical history.

### 12. Error & Edge Case Handling

- Authentication errors are displayed to the user.
- Invalid form inputs receive validation feedback.
- Loading indicators are shown during asynchronous operations.
- Network and database errors are handled with error messages.
- Empty lists display appropriate empty states.
- Delete operations require confirmation.
- Submission controls are disabled while saving data.
- Camera and gallery permissions are requested when needed.

---

## Author

Anita Metodieva

Developed as part of the React Native course at SoftUni.
