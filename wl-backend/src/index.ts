import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { authRequired, signToken } from './auth';

const prisma = new PrismaClient();
const app = express();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Auth schemas
const Creds = z.object({ email: z.string().email(), password: z.string().min(8) });

app.post('/api/auth/signup', async (req, res) => {
  const parsed = Creds.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);
  const { email, password } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: 'Email already registered' });

  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, password: hash } });
  const token = signToken(user.id);
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
  res.json({ id: user.id, email: user.email });
});

app.post('/api/auth/login', async (req, res) => {
  const parsed = Creds.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);
  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = signToken(user.id);
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
  res.json({ id: user.id, email: user.email });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

app.get('/api/auth/me', authRequired, async (req, res) => {
  const me = await prisma.user.findUnique({
    where: { id: (req as any).userId },
    select: { id: true, email: true }
  });
  res.json(me);
});

// Seed demo survey
app.post('/api/seed', async (_req, res) => {
  const survey = await prisma.survey.create({
    data: {
      title: 'User Intake',
      description: 'Demo demographic & health intake',
      questions: {
        create: [
          { title: 'Age', type: 'NUMBER', required: true },
          { title: 'Gender', type: 'SELECT', options: { create: [
            { label: 'Female', value: 'female' },
            { label: 'Male', value: 'male' },
            { label: 'Other', value: 'other' },
          ]}},
          { title: 'Conditions', type: 'MULTISELECT', options: { create: [
            { label: 'Diabetes', value: 'diabetes' },
            { label: 'Hypertension', value: 'hypertension' },
            { label: 'None', value: 'none' },
          ]}},
          { title: 'Notes', type: 'LONG_TEXT', required: false },
        ]
      }
    }
  });
  res.json({ surveyId: survey.id });
});

// Surveys
app.get('/api/surveys', authRequired, async (_req, res) => {
  const surveys = await prisma.survey.findMany({
    select: { id: true, title: true, description: true }
  });
  res.json(surveys);
});

app.get('/api/surveys/:id', authRequired, async (req, res) => {
  const id = Number(req.params.id);
  const survey = await prisma.survey.findUnique({
    where: { id },
    include: { questions: { include: { options: true } } },
  });
  if (!survey) return res.status(404).json({ error: 'Not found' });
  res.json(survey);
});

// Responses
const CreateResponse = z.object({
  surveyId: z.number().int(),
  answers: z.array(z.object({
    questionId: z.number().int(),
    value: z.union([z.string(), z.array(z.string())])
  }))
});

app.post('/api/responses', authRequired, async (req, res) => {
  const parsed = CreateResponse.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);
  const { surveyId, answers } = parsed.data;

  const response = await prisma.response.create({
    data: {
      surveyId,
      userId: (req as any).userId,
      answers: {
        create: answers.map(a => ({
          questionId: a.questionId,
          value: Array.isArray(a.value) ? JSON.stringify(a.value) : a.value
        }))
      }
    }
  });

  res.json({ id: response.id });
});

app.get('/api/responses/mine', authRequired, async (req, res) => {
  const surveyId = Number(req.query.surveyId);
  const response = await prisma.response.findFirst({
    where: { surveyId, userId: (req as any).userId },
    orderBy: { createdAt: 'desc' },
    include: { answers: true }
  });
  res.json(response);
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API on :${port}`));
