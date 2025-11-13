import Joi from "joi";

export const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Please provide a valid email",
    "any.required": "Email is required",
  }),
  password: Joi.string().min(6).required().messages({
    "string.min": "Password must be at least 6 characters",
    "any.required": "Password is required",
  }),
  name: Joi.string().min(2).required().messages({
    "string.min": "Name must be at least 2 characters",
    "any.required": "Name is required",
  }),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const workspaceSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(500).optional(),
  icon: Joi.string().optional(),
});

export const pageSchema = Joi.object({
  title: Joi.string().min(1).max(200).required(),
  workspaceId: Joi.string().required(),
  parentId: Joi.string().optional(),
  icon: Joi.string().optional(),
  coverImage: Joi.string().optional(),
});

export const blockSchema = Joi.object({
  pageId: Joi.string().required(),
  type: Joi.string()
    .valid(
      "TEXT",
      "HEADING_1",
      "HEADING_2",
      "HEADING_3",
      "BULLET_LIST",
      "NUMBERED_LIST",
      "TODO",
      "TOGGLE",
      "QUOTE",
      "DIVIDER",
      "CODE",
      "IMAGE",
      "VIDEO",
      "FILE",
      "EMBED",
      "TABLE",
      "CALLOUT"
    )
    .required(),
  content: Joi.object().required(),
  position: Joi.number().required(),
  parentId: Joi.string().optional(),
});

export const commentSchema = Joi.object({
  content: Joi.string().min(1).max(1000).required(),
  pageId: Joi.string().required(),
});
