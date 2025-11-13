const Joi = require("joi");

// ✅ Register validation
const registerValidation = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

// ✅ Login validation
const loginValidation = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

module.exports = {
  registerValidation,
  loginValidation,
};
