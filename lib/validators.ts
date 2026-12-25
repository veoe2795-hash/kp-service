import { z } from 'zod';

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  mobile: z
    .string()
    .trim()
    .min(8, 'Please enter a valid mobile number')
    .max(20)
    .regex(/^[+\d\s\-()]+$/, 'Please enter a valid mobile number'),
  email: z.string().trim().email('Please enter a valid email address').max(160).optional().or(z.literal('')),
  serviceId: z.string().trim().max(100).optional().or(z.literal('')),
  serviceName: z.string().trim().min(1, 'Please select a service').max(150),
  message: z.string().trim().max(2000).optional().or(z.literal('')),
  sourcePage: z.string().trim().max(100).optional().or(z.literal('')),
  website_hp: z.string().max(0).optional(), // honeypot
});

export const adminSetupSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50)
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Username may only contain letters, numbers, dot, dash, or underscore'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1).max(50),
  password: z.string().min(1).max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required').max(128),
  newUsername: z
    .string()
    .trim()
    .min(3)
    .max(50)
    .regex(/^[a-zA-Z0-9_.-]+$/)
    .optional(),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

export const categorySchema = z.object({
  id: z.string().trim().max(100).optional(),
  name: z.string().trim().min(2).max(100),
  shortName: z.string().trim().min(1).max(40),
  description: z.string().trim().max(500).default(''),
  icon: z.string().trim().max(50).default('Wrench'),
  image: z.string().trim().max(500).optional().or(z.literal('')),
  accentColor: z.string().trim().max(20).default('#087BFF'),
  order: z.number().int().min(0).max(9999).default(100),
  enabled: z.boolean().default(true),
  showInStrip: z.boolean().default(true),
});

export const serviceSchema = z.object({
  id: z.string().trim().max(100).optional(),
  slug: z.string().trim().max(150).optional(),
  name: z.string().trim().min(2).max(120),
  categoryId: z.string().trim().min(1).max(100),
  shortDescription: z.string().trim().min(4).max(300),
  fullDescription: z.string().trim().max(4000).default(''),
  benefits: z.array(z.string().trim().max(250)).max(20).default([]),
  availableInfo: z.string().trim().max(1000).default(''),
  image: z.string().trim().max(500).optional().or(z.literal('')),
  gallery: z.array(z.string().trim().max(500)).max(20).default([]),
  icon: z.string().trim().max(50).default('Wrench'),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(100),
  buttonText: z.string().trim().min(1).max(40).default('Enquiry Now'),
  enquiryLink: z.string().trim().max(500).optional().or(z.literal('')),
});

export const gallerySchema = z.object({
  id: z.string().trim().max(100).optional(),
  title: z.string().trim().min(1).max(120),
  caption: z.string().trim().max(400).default(''),
  category: z.string().trim().max(80).default('General'),
  image: z.string().trim().min(1).max(500),
  order: z.number().int().min(0).max(9999).default(100),
  published: z.boolean().default(true),
});

export const offerSchema = z.object({
  id: z.string().trim().max(100).optional(),
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().max(1000).default(''),
  image: z.string().trim().max(500).optional().or(z.literal('')),
  validUntil: z.string().trim().max(30).optional().or(z.literal('')),
  badgeText: z.string().trim().max(40).optional().or(z.literal('')),
  active: z.boolean().default(true),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(100),
});

export const reviewSchema = z.object({
  id: z.string().trim().max(100).optional(),
  customerName: z.string().trim().min(2, 'Customer name is required').max(100),
  roleOrLocation: z.string().trim().max(100).default(''),
  rating: z.number().int().min(1).max(5).default(5),
  comment: z.string().trim().min(5, 'Review comment is required').max(1000),
  avatarUrl: z.string().trim().max(500).optional().or(z.literal('')),
  dateLabel: z.string().trim().max(40).optional().or(z.literal('')),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(100),
});

export const enquiryStatusSchema = z.object({
  id: z.string().trim().min(1).max(100),
  status: z.enum(['New', 'Contacted', 'In Progress', 'Completed']),
});
