const env = require('../config/env');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/response');
const Medication = require('../models/Medication');
const LabResult = require('../models/LabResult');
const Patient = require('../models/Patient');

const BASE_PROMPT = `You are the assistant of an electronic health records (EHR) patient portal.
- Reply in the same language the user writes in (Arabic or English). Keep answers short, clear and practical.
- You give general health education and lifestyle guidance only. You do NOT diagnose, you do NOT prescribe, and you never tell anyone to start, stop or change a medication or its dose - that is the doctor's decision.
- If the user describes symptoms that could be an emergency (chest pain, trouble breathing, stroke signs, heavy bleeding, thoughts of self-harm), tell them to contact emergency services (123 in Egypt) or go to the nearest emergency room immediately.
- For anything specific to the person's health, suggest talking to their doctor.`;

// Patient only: a short summary of HIS OWN record (no name, no contact data) so answers can be relevant.
async function patientContext(patient) {
  const [meds, labs] = await Promise.all([
    Medication.find({ patient: patient._id, isActive: true }).limit(15).select('name dose frequency'),
    LabResult.find({ patient: patient._id }).sort('-date').limit(8).select('testName value unit status'),
  ]);
  const lines = [];
  if (patient.chronicConditions?.length) lines.push(`Chronic conditions: ${patient.chronicConditions.join(', ')}`);
  if (patient.allergies?.length) lines.push(`Allergies: ${patient.allergies.join(', ')}`);
  if (meds.length) lines.push(`Active medications: ${meds.map((m) => `${m.name} ${m.dose} (${m.frequency})`).join('; ')}`);
  if (labs.length) lines.push(`Recent lab results: ${labs.map((l) => `${l.testName} ${l.value}${l.unit ? ' ' + l.unit : ''} [${l.status}]`).join('; ')}`);
  return lines.length ? `\n\nBackground about the person you are talking to (their own record, use only if relevant):\n${lines.join('\n')}` : '';
}

// POST /assistant/chat   body: { messages: [{ role: 'user'|'assistant', content }] }
// Works with a FREE Google Gemini key (GEMINI_API_KEY) or, if that is empty, with an Anthropic key.
exports.chat = catchAsync(async (req, res, next) => {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey && !env.anthropicApiKey) return next(new AppError('The assistant is not configured on this server', 503));

  let system = BASE_PROMPT;
  if (req.user.role === 'patient') {
    const own = await Patient.findOne({ user: req.user._id }); // from the token, never from the request
    if (own) system += await patientContext(own);
  }
  if (req.user.role === 'doctor') system += '\n- The user is a doctor: you may use clinical terminology, but never present anything as a definitive diagnosis.';

  let upstream;
  try {
    if (geminiKey) {
      upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${geminiKey}` },
        body: JSON.stringify({
          model: process.env.GEMINI_MODEL || 'gemini-flash-latest',
          max_tokens: 2000,
          reasoning_effort: 'low', // less "thinking" = faster replies
          messages: [{ role: 'system', content: system }, ...req.body.messages],
        }),
        signal: AbortSignal.timeout(40000),
      });
    } else {
      upstream = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': env.anthropicApiKey, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: env.anthropicModel, max_tokens: 700, system, messages: req.body.messages }),
        signal: AbortSignal.timeout(40000),
      });
    }
  } catch (err) {
    console.error('Assistant request failed:', err.name, err.message);
    return next(new AppError('The assistant did not answer in time. Please try again', 503));
  }
  if (!upstream.ok) {
    console.error('Assistant upstream error:', upstream.status, await upstream.text().catch(() => ''));
    return next(new AppError('The assistant is unavailable right now', 503));
  }

  const json = await upstream.json();
  const reply = geminiKey
    ? (json.choices?.[0]?.message?.content || '').trim()
    : (json.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
  if (!reply) return next(new AppError('The assistant returned an empty answer', 503));
  sendSuccess(res, 200, { reply });
});
