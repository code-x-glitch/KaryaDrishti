import { z } from 'zod';

export const STAFF_SKILL_OPTIONS = [
  'Electrical repair',
  'Road maintenance',
  'Plumbing / water systems',
  'Drainage and sanitation',
  'Park and public facility upkeep',
  'Building maintenance',
  'Traffic and road safety',
  'Waste management',
  'Inspection and reporting',
  'General maintenance',
] as const;

const phoneRegex = /^[0-9+()\-\s]{8,20}$/;

export const staffApplicationSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(120, 'Full name is too long.'),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  phone: z.string().trim().min(8, 'Phone number is required.').max(20, 'Phone number is too long.').regex(phoneRegex, 'Enter a valid phone number.'),
  address: z.string()
  .trim()
  .min(8, 'Please enter a complete address (at least 8 characters).')
  .max(300, 'Address is too long.'),
  skills: z.array(z.string().trim().min(1)).min(1, 'Select at least one skill.').max(20),
  experienceYears: z.coerce.number().int('Enter whole years.').min(0, 'Experience cannot be negative.').max(60, 'Enter a valid number of years.'),
  qualifications: z.string().trim().max(1000).optional().or(z.literal('')),
  preferredCategories: z.array(z.string().trim().min(1)).max(20).optional().default([]),
  message: z.string().trim().max(1500).optional().or(z.literal('')),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72, 'Password is too long.').optional().or(z.literal('')),
  confirmPassword: z.string().optional().or(z.literal('')),
}).superRefine((value, ctx) => {
  if (value.password && value.password !== value.confirmPassword) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['confirmPassword'], message: 'Passwords do not match.' });
  }
});

export type StaffApplicationFormValues = z.input<typeof staffApplicationSchema>;
export type StaffApplicationParsed = z.output<typeof staffApplicationSchema>;

export const citizenConversionSchema = staffApplicationSchema;
export const directStaffApplicationSchema = staffApplicationSchema;
