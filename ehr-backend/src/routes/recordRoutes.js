/** Doctor-side routers for ONE patient's records (mounted at /patients/:id/<entity>). Auth, audit and ownership come from the parent router. */
const express = require('express');
const { validate } = require('../middleware/validate');
const v = require('../validators/recordValidators');
const lab = require('../controllers/labResultController');
const med = require('../controllers/medicationController');
const appt = require('../controllers/appointmentController');
const note = require('../controllers/noteController');
const msg = require('../controllers/messageController');
const make = () => express.Router({ mergeParams: true });

const labResults = make();
labResults.get('/', validate(v.listLabResults), lab.list);
labResults.post('/', validate(v.createLabResult), lab.create);
labResults.patch('/:labId', validate(v.updateLabResult), lab.update);
labResults.delete('/:labId', validate(v.labIdParams), lab.remove);

const medications = make();
medications.get('/', validate(v.listMedications), med.list);
medications.post('/', validate(v.createMedication), med.create);
medications.patch('/:medId', validate(v.updateMedication), med.update);
medications.delete('/:medId', validate(v.medIdParams), med.remove);

const appointments = make();
appointments.get('/', validate(v.listAppointments), appt.list);
appointments.post('/', validate(v.createAppointment), appt.create);
appointments.patch('/:appointmentId', validate(v.updateAppointment), appt.update);
appointments.delete('/:appointmentId', validate(v.apptIdParams), appt.remove);

const notes = make();
notes.get('/', validate(v.listNotes), note.list);
notes.post('/', validate(v.createNote), note.create);
notes.patch('/:noteId', validate(v.updateNote), note.update);
notes.delete('/:noteId', validate(v.noteIdParams), note.remove);

const messages = make();
messages.get('/', validate(v.listMessages), msg.thread);
messages.post('/', validate(v.createMessage), msg.send);

module.exports = { labResults, medications, appointments, notes, messages };
