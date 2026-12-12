const { z } = require('zod');
const { idParams, listQuery } = require('./common');

exports.patientIdParams = { params: idParams };

exports.listMyPatients = {
  query: listQuery.extend({ search: z.string().trim().max(100).optional() }),
};
