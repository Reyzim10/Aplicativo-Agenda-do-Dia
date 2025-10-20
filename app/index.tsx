import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Keyboard, Alert, Modal, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import TaskItem from '../components/TaskItem';
import Header from '../components/Header';
import colors from '../constants/colors';

type Task = {
  id: string;
  title: string;
  done: boolean;
};

export default function IndexScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [text, setText] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const STORAGE_KEY = '@agenda_do_dia_v1';

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    saveTasks();
  }, [tasks]);

  const loadTasks = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) setTasks(JSON.parse(saved));
    } catch (e) {
      console.log('Erro ao carregar tarefas:', e);
    }
  };

  const saveTasks = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.log('Erro ao salvar tarefas:', e);
    }
  };

  const addTask = () => {
    const title = text.trim();
    if (!title) {
      Alert.alert('Atenção', 'Digite uma tarefa antes de adicionar.');
      return;
    }
    const newTask = { id: Date.now().toString(), title, done: false };
    setTasks([newTask, ...tasks]);
    setText('');
    Keyboard.dismiss();
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const removeTask = (id: string) => {
    Alert.alert('Remover tarefa', 'Tem certeza que deseja remover esta tarefa?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => setTasks(tasks.filter(t => t.id !== id)) },
    ]);
  };

  const onLongPressTask = (id: string, title: string) => {
    setEditingTaskId(id);
    setEditingText(title);
  };

  const saveEdit = () => {
    if (!editingTaskId) return;
    const title = editingText.trim();
    if (!title) {
      Alert.alert('Atenção', 'O título não pode ficar vazio.');
      return;
    }
    setTasks(tasks.map(t => (t.id === editingTaskId ? { ...t, title } : t)));
    setEditingTaskId(null);
    setEditingText('');
  };

  const clearCompleted = () => {
    if (tasks.every(t => !t.done)) {
      Alert.alert('Nada para limpar', 'Não há tarefas conclúidas.');
      return;
    }
    Alert.alert('Limpar concluídas', 'Remover todas as tarefas concluídas?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => setTasks(tasks.filter(t => !t.done)) },
    ]);
  };

  const doneCount = tasks.filter(t => t.done).length;

  return (
    <View style={styles.container}>
      <Header title="Agenda do Dia" subtitle="Organize suas tarefas e marque as concluídas" />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Digite uma nova tarefa"
          value={text}
          onChangeText={setText}
          onSubmitEditing={addTask}
        />
        <TouchableOpacity style={styles.addButton} onPress={addTask}>
          <Text style={styles.addButtonText}>Adicionar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Tarefas</Text>
          <Text style={styles.cardCounter}>{doneCount} / {tasks.length}</Text>
        </View>
        {tasks.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>Nenhuma tarefa — adicione a primeira!</Text>
          </View>
        ) : (
          <FlatList
            data={tasks}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TaskItem
                title={item.title}
                done={item.done}
                onToggle={() => toggleTask(item.id)}
                onRemove={() => removeTask(item.id)}
                onLongPress={() => onLongPressTask(item.id, item.title)}
              />
            )}
          />
        )}
      </View>

      <TouchableOpacity style={styles.clearButton} onPress={clearCompleted}>
        <Text style={styles.clearButtonText}>Limpar concluídas</Text>
      </TouchableOpacity>

      <Modal visible={!!editingTaskId} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Editar tarefa</Text>
            <TextInput
              style={styles.input}
              value={editingText}
              onChangeText={setEditingText}
              onSubmitEditing={saveEdit}
              autoFocus
            />
            <View style={styles.modalActions}>
              <Pressable onPress={() => { setEditingTaskId(null); setEditingText(''); }} style={styles.modalButton}>
                <Text>Cancelar</Text>
              </Pressable>
              <Pressable onPress={saveEdit} style={[styles.modalButton, { marginLeft: 8, backgroundColor: '#0a84ff', padding: 10, borderRadius: 6 }]}>
                <Text style={{ color: '#fff' }}>Salvar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.subtext,
    marginBottom: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  input: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addButtonText: {
    color: colors.white,
    fontWeight: '600',
  },
  card: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 6,
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  cardCounter: {
    fontSize: 14,
    color: colors.subtext,
  },
  emptyWrap: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.subtext,
  },
  clearButton: {
    position: 'absolute',
    bottom: 90,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingVertical: 10,
    zIndex: 1,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 8,
    marginHorizontal: 20,
  },
  clearButtonText: {
    color: colors.danger,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '90%',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  modalButton: {
    padding: 10,
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 36,
    backgroundColor: colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  fabText: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '700',
  },
});
