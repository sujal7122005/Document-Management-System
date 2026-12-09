import type { Request, Response } from 'express';
import { sendCreated, sendSuccess } from '../../utils/response.js';
import type { CreateCategoryInput, UpdateCategoryInput } from './categories.schema.js';
import * as categoriesService from './categories.service.js';

export async function list(_req: Request, res: Response): Promise<void> {
  const categories = await categoriesService.listCategories();
  sendSuccess(res, categories);
}

export async function create(req: Request, res: Response): Promise<void> {
  const input = req.validated?.body as CreateCategoryInput;
  const category = await categoriesService.createCategory(input, req.user!.id);
  sendCreated(res, category);
}

export async function update(req: Request, res: Response): Promise<void> {
  const { id } = req.validated?.params as { id: string };
  const input = req.validated?.body as UpdateCategoryInput;
  const category = await categoriesService.updateCategory(id, input, req.user!.id);
  sendSuccess(res, category);
}

export async function remove(req: Request, res: Response): Promise<void> {
  const { id } = req.validated?.params as { id: string };
  await categoriesService.deleteCategory(id, req.user!.id);
  sendSuccess(res, { deleted: true });
}
