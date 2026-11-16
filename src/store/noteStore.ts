import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createId } from '@/lib/id';
import { createPersistStorage, StorageKeys } from '@/lib/storage';
import type { NewNote, Note } from '@/types/note';

type NoteState = {
  notes: Note[];
  addNote: (input: NewNote) => Note;
  updateNote: (id: string, patch: Partial<Pick<Note, 'title' | 'body' | 'pinned'>>) => void;
  deleteNote: (id: string) => void;
  togglePin: (id: string) => void;
};

export const useNoteStore = create<NoteState>()(
  persist(
    (set) => ({
      notes: [],
      addNote: (input) => {
        const now = Date.now();
        const note: Note = {
          id: createId(),
          title: input.title.trim(),
          body: input.body?.trim() ?? '',
          pinned: false,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ notes: [note, ...state.notes] }));
        return note;
      },
      updateNote: (id, patch) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, ...patch, updatedAt: Date.now() } : note
          ),
        })),
      deleteNote: (id) =>
        set((state) => ({ notes: state.notes.filter((note) => note.id !== id) })),
      togglePin: (id) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, pinned: !note.pinned, updatedAt: Date.now() } : note
          ),
        })),
    }),
    {
      name: StorageKeys.notes,
      storage: createPersistStorage<NoteState>(),
    }
  )
);
