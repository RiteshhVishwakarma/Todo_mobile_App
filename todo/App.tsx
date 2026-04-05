import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

type Task = {
  id: string;
  title: string;
  description: string;
  deadline: string;
  done: boolean;
};

export default function App() {
  const [dark, setDark] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editId, setEditId] = useState<string | null>(null);

  // Load tasks and dark mode on app start
  useEffect(() => {
    AsyncStorage.multiGet(['tasks', 'darkMode']).then(([tasksEntry, darkEntry]) => {
      if (tasksEntry[1]) setTasks(JSON.parse(tasksEntry[1]));
      if (darkEntry[1] !== null) setDark(darkEntry[1] === 'true');
    });
  }, []);

  // Save tasks whenever they change
  useEffect(() => {
    AsyncStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Save dark mode whenever it changes
  useEffect(() => {
    AsyncStorage.setItem('darkMode', String(dark));
  }, [dark]);

  const c = dark ? colors.dark : colors.light;

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    if (editId === id) cancelEdit();
  };

  const startEdit = (task: Task) => {
    setEditId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setDeadline(task.deadline);
  };

  const cancelEdit = () => {
    setEditId(null);
    setTitle('');
    setDescription('');
    setDeadline('');
  };

  const addTask = () => {
    if (!title.trim()) return;
    if (editId) {
      setTasks(prev => prev.map(t => t.id === editId
        ? { ...t, title: title.trim(), description: description.trim(), deadline: deadline.trim() }
        : t
      ));
      cancelEdit();
    } else {
      setTasks(prev => [
        { id: Date.now().toString(), title: title.trim(), description: description.trim(), deadline: deadline.trim(), done: false },
        ...prev,
      ]);
      setTitle('');
      setDescription('');
      setDeadline('');
    }
  };

  const isOverdue = (deadline: string) => {
    if (!deadline) return false;
    return new Date(deadline) < new Date(new Date().toDateString());
  };

  const formatDeadline = (deadline: string) => {
    if (!deadline) return '';
    const d = new Date(deadline);
    return isNaN(d.getTime()) ? deadline : d.toDateString();
  };

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <StatusBar style={dark ? 'light' : 'dark'} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.heading, { color: c.text }]}>Tasks</Text>
        <View style={styles.toggle}>
          <Text style={[styles.toggleLabel, { color: c.muted }]}>{dark ? '🌙' : '☀️'}</Text>
          <Switch
            value={dark}
            onValueChange={setDark}
            thumbColor={dark ? '#fff' : '#111'}
            trackColor={{ false: '#ccc', true: '#555' }}
          />
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {/* Input card */}
        <View style={[styles.card, { backgroundColor: c.card, borderColor: editId ? '#3b82f6' : c.border }]}>
          {editId && <Text style={styles.editLabel}>Editing task</Text>}
          <TextInput
            style={[styles.input, { color: c.text, borderBottomColor: c.border }]}
            placeholder="Task title"
            placeholderTextColor={c.muted}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={[styles.input, styles.descInput, { color: c.text, borderBottomColor: 'transparent' }]}
            placeholder="Description (optional)"
            placeholderTextColor={c.muted}
            value={description}
            onChangeText={setDescription}
            multiline
          />
          <TextInput
            style={[styles.input, { color: c.text, borderBottomColor: c.border }]}
            placeholder="Deadline — YYYY-MM-DD (optional)"
            placeholderTextColor={c.muted}
            value={deadline}
            onChangeText={setDeadline}
            keyboardType="numbers-and-punctuation"
          />
          <View style={styles.btnRow}>
            {editId && (
              <TouchableOpacity style={[styles.btn, styles.cancelBtn, { borderColor: c.border }]} onPress={cancelEdit} activeOpacity={0.8}>
                <Text style={[styles.btnText, { color: c.muted }]}>Cancel</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: editId ? '#3b82f6' : c.accent, flex: 1 }]}
              onPress={addTask}
              activeOpacity={0.8}
            >
              <Text style={[styles.btnText, { color: editId ? '#fff' : dark ? '#111' : '#fff' }]}>{editId ? 'Save' : 'Add'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Task list */}
        <FlatList
          data={tasks}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: c.muted }]}>No tasks yet</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => toggleTask(item.id)}
              style={[styles.taskCard, { backgroundColor: item.done ? '#0d2e1a' : c.card, borderColor: item.done ? '#22c55e' : c.border }]}
            >
              <View style={styles.taskRow}>
                <View style={[styles.check, { borderColor: item.done ? '#22c55e' : c.muted, backgroundColor: item.done ? '#22c55e' : 'transparent' }]}>
                  {item.done && <Text style={styles.checkMark}>✓</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.taskTitle, { color: item.done ? '#22c55e' : c.text, textDecorationLine: item.done ? 'line-through' : 'none' }]}>
                    {item.title}
                  </Text>
                  {item.description ? (
                    <Text style={[styles.taskDesc, { color: c.muted }]}>{item.description}</Text>
                  ) : null}
                  {item.deadline ? (
                    <Text style={[styles.deadline, { color: item.done ? c.muted : isOverdue(item.deadline) ? '#ef4444' : c.muted }]}>
                      {isOverdue(item.deadline) && !item.done ? '⚠ ' : '🗓 '}{formatDeadline(item.deadline)}
                    </Text>
                  ) : null}
                </View>
                <View style={styles.actions}>
                  <TouchableOpacity onPress={() => startEdit(item)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Text style={[styles.actionIcon, { color: '#3b82f6' }]}>✎</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteTask(item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Text style={[styles.actionIcon, { color: '#ef4444' }]}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      </KeyboardAvoidingView>
    </View>
  );
}

const colors = {
  light: {
    bg: '#f5f5f5',
    card: '#ffffff',
    text: '#111111',
    muted: '#888888',
    border: '#e0e0e0',
    accent: '#111111',
  },
  dark: {
    bg: '#111111',
    card: '#1e1e1e',
    text: '#f0f0f0',
    muted: '#666666',
    border: '#2a2a2a',
    accent: '#f0f0f0',
  },
};

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  heading: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  toggleLabel: { fontSize: 16 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  input: {
    fontSize: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    marginBottom: 10,
  },
  descInput: { minHeight: 60, textAlignVertical: 'top' },
  btn: {
    marginTop: 4,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnRow: { flexDirection: 'row', marginTop: 4, gap: 8 },
  cancelBtn: { borderWidth: 1, backgroundColor: 'transparent', paddingHorizontal: 16 },
  editLabel: { fontSize: 12, fontWeight: '600', color: '#3b82f6', marginBottom: 8 },
  btnText: { fontSize: 15, fontWeight: '600' },
  list: { paddingBottom: 40 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 14 },
  taskCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  taskRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  check: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  checkMark: { fontSize: 11, fontWeight: '700', color: '#fff' },
  taskTitle: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  taskDesc: { fontSize: 13, lineHeight: 18 },
  deadline: { fontSize: 12, marginTop: 4 },
  actions: { flexDirection: 'column', gap: 10, marginLeft: 8, justifyContent: 'center' },
  actionIcon: { fontSize: 16, fontWeight: '600' },
});
