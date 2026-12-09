export type ActivityAction =
  | 'document.upload'
  | 'document.update'
  | 'document.download'
  | 'document.delete'
  | 'document.bulk_move'
  | 'document.bulk_delete'
  | 'category.create'
  | 'category.update'
  | 'category.delete';

export interface ActivityItem {
  id: string;
  action: ActivityAction;
  actor: {
    id: string;
    name: string;
    email: string;
  };
  targetType: 'document' | 'category';
  targetId: string;
  targetName: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface ActivityQuery {
  action?: ActivityAction | '';
  page?: number;
  limit?: number;
}

