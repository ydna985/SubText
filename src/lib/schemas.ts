import { z } from 'zod';
import { relationshipTypes } from '@/lib/constants';

const phoneSchema = z
  .string()
  .trim()
  .min(7, 'Phone number is required')
  .refine((phone) => phone.replace(/\D/g, '').length >= 10, 'Enter a valid phone number');

export const signupSchema = z.object({
  name: z.string().min(2, 'Name is required').max(80, 'Name is too long'),
  phone: phoneSchema,
  password: z.string().min(8, 'Use at least 8 characters')
});

export const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(8, 'Password is required')
});

export const projectSchema = z.object({
  name: z.string().min(2, 'Project name is required').max(120, 'Project name is too long')
});

export const boardSchema = z.object({
  name: z.string().min(2, 'Board name is required').max(80, 'Board name is too long')
});

export const relationshipSchema = z.object({
  sourceCharacterId: z.string().min(1),
  targetCharacterId: z.string().min(1),
  relationshipType: z.enum(relationshipTypes)
});

export const characterSchema = z.object({
  name: z.string().min(2, 'Character name is required').max(80, 'Character name is too long'),
  description: z.string().max(500, 'Description is too long').default(''),
  objective: z.string().max(200, 'Objective is too long').default(''),
  emotion: z.string().max(80, 'Emotion is too long').default(''),
  relationshipType: z.enum(relationshipTypes).default('friend'),
  linkedCharacterIds: z.array(z.string().min(1)).default([])
});

export const characterUpdateSchema = characterSchema.partial().extend({
  id: z.string().min(1)
});

export const positionSchema = z.object({
  id: z.string().min(1),
  x: z.number(),
  y: z.number()
});

export type SignupValues = z.infer<typeof signupSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export type ProjectValues = z.infer<typeof projectSchema>;
export type BoardValues = z.infer<typeof boardSchema>;
export type CharacterValues = z.infer<typeof characterSchema>;
export type CharacterUpdateValues = z.infer<typeof characterUpdateSchema>;
export type RelationshipValues = z.infer<typeof relationshipSchema>;
export type PositionValues = z.infer<typeof positionSchema>;