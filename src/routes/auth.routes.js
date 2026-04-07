import { Router } from "express";
import { login, register } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import { requireEmail, requireString } from "../utils/validators.js";

const router = Router();

const registerValidator = (req) => ({
  name: requireString(req.body.name, "Name", { minLength: 2, maxLength: 100 }),
  email: requireEmail(req.body.email),
  password: requireString(req.body.password, "Password", {
    minLength: 6,
    maxLength: 72,
  }),
});

const loginValidator = (req) => ({
  email: requireEmail(req.body.email),
  password: requireString(req.body.password, "Password", {
    minLength: 1,
    maxLength: 72,
  }),
});

router.post("/register", validate(registerValidator), register);
router.post("/login", validate(loginValidator), login);

export default router;
