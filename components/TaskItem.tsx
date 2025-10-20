import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import colors from '../constants/colors';

type Props = {
  title: string;
  done: boolean;
  onToggle: () => void;
  onRemove: () => void;
  onEdit?: () => void;
  onLongPress?: () => void;
};

export default function TaskItem({ title, done, onToggle, onRemove, onLongPress, onEdit }: Props) {
  return (
    <TouchableOpacity onPress={onToggle} onLongPress={onLongPress} style={styles.taskRow}>
      <View style={[styles.checkbox, done && styles.checkboxDone]}>
        <Text style={styles.checkMark}>{done ? '✓' : ''}</Text>
      </View>
      <View style={styles.textWrap}>
        <Text style={[styles.title, done && styles.titleDone]}>{title}</Text>
        <Text style={styles.subtitle}>{done ? 'Concluída' : 'Pendente'}</Text>
      </View>
      <TouchableOpacity onPress={onRemove} style={styles.removeBtn}>
        <Text style={styles.remove}>✕</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderRadius: 4,
    borderColor: colors.border,
    marginRight: 10,
  },
  checkboxDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    color: colors.text,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: colors.subtext,
  },
  subtitle: {
    fontSize: 12,
    color: colors.subtext,
  },
  remove: {
    color: colors.danger,
    fontWeight: '600',
  },
  removeBtn: {
    padding: 5,
  },
  checkMark: {
    fontSize: 16,
  },
});
