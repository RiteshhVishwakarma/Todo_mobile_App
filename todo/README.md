# Todo App

A minimal, clean task management app built with React Native and Expo. Supports dark mode, deadlines, and persists data locally on the device.

## Install

> **[⬇ Download & Install Android APK](https://expo.dev/accounts/raajsharma/projects/todo/builds/6a84b8b1-f74c-42ff-8621-9aba7d13c1fb)**

Open the link on your Android phone, download the APK, and tap to install. Make sure "Install from unknown sources" is enabled in your phone settings.

## Features

- Add tasks with a title, description, and optional deadline
- Mark tasks as complete with a green indicator
- Edit or delete any task
- Overdue deadline warning in red
- Dark / light mode toggle
- Data persists across app restarts using local device storage

## Tech Stack

- [Expo](https://expo.dev) (SDK 54)
- React Native
- TypeScript
- AsyncStorage for local persistence

## Project Structure

```
todo/
├── App.tsx          # entire app lives here
├── index.ts         # entry point, registers App component
├── app.json         # Expo config (name, icons, android package, etc.)
├── eas.json         # EAS Build config for cloud builds
├── package.json     # dependencies
└── assets/          # icons and splash screen images
```

## Getting Started

**Prerequisites**
- Node.js installed
- Expo CLI: `npm install -g expo-cli`

**Run locally**
```bash
npm install
npx expo start
```
Scan the QR code with the Expo Go app on your phone.

## Building for Android

This project uses EAS Build to produce an installable APK.

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Once the build finishes, download the APK from the EAS dashboard or scan the QR code on the build page to install directly on your phone.

## Codebase Walkthrough

### `App.tsx`

The entire app is a single component. Here is how it is organized:

**State**

```ts
const [tasks, setTasks] = useState<Task[]>([]);   // list of all tasks
const [editId, setEditId] = useState<string | null>(null); // id of task being edited
const [title, setTitle] = useState('');
const [description, setDescription] = useState('');
const [deadline, setDeadline] = useState('');
const [dark, setDark] = useState(false);          // dark mode toggle
```

**Task type**

```ts
type Task = {
  id: string;
  title: string;
  description: string;
  deadline: string;   // stored as YYYY-MM-DD string
  done: boolean;
};
```

**Persistence**

On app launch, tasks are loaded from device storage:
```ts
useEffect(() => {
  AsyncStorage.getItem('tasks').then(val => {
    if (val) setTasks(JSON.parse(val));
  });
}, []);
```

Every time tasks change, they are saved automatically:
```ts
useEffect(() => {
  AsyncStorage.setItem('tasks', JSON.stringify(tasks));
}, [tasks]);
```

**Core functions**

| Function | What it does |
|---|---|
| `addTask` | Adds a new task or saves edits if `editId` is set |
| `deleteTask` | Removes a task by id, clears edit state if needed |
| `toggleTask` | Flips the `done` boolean on a task |
| `startEdit` | Loads a task's values into the input form |
| `cancelEdit` | Clears the form and resets edit state |
| `isOverdue` | Returns true if deadline date is before today |
| `formatDeadline` | Converts YYYY-MM-DD to a readable date string |

**UI structure**

```
<View>                        ← root screen
  <Header />                  ← title + dark mode switch
  <KeyboardAvoidingView>
    <InputCard />             ← title, description, deadline inputs + Add/Save button
    <FlatList>
      <TaskCard />            ← per task: checkbox, title, description, deadline, edit/delete buttons
    </FlatList>
  </KeyboardAvoidingView>
</View>
```

**Color theming**

Two color objects (`colors.light` and `colors.dark`) define the full palette. The active one is selected based on the `dark` state and stored in `c`, then applied inline to every component.

```ts
const c = dark ? colors.dark : colors.light;
```

**Edit mode**

When editing, the input card border turns blue, an "Editing task" label appears, and the Add button becomes a Save button. A Cancel button also appears. This is all driven by whether `editId` is null or not.

**Deadline display**

- Shows a 🗓 icon with the formatted date
- If the deadline has passed and the task is not done, it turns red with a ⚠ warning
- Once a task is marked done, the deadline fades to muted color regardless
