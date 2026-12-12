export interface Poem {
  _id: string;
  title?: string;
  content: string;
  author: string;
  type: 'poem' | 'quote';
  createdAt: string;
  updatedAt?: string;
  likes: number;
}

export interface Feedback {
  _id: string;
  poemId:
    | string
    | {
        _id: string;
        title?: string;
        content: string;
        type: 'poem' | 'quote';
      };
  name?: string;
  email?: string;
  phone?: string;
  message: string;
  anonymous: boolean;
  createdAt: string;
}
