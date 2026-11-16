export type Note = {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
};

export type NewNote = {
  title: string;
  body?: string;
};
