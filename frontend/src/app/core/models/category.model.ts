export interface Category {
  id: string;
  name: string;
  description?: string;
  color: string;
  isSystem: boolean;
  documentCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryPayload {
  name: string;
  description?: string;
  color?: string;
}
