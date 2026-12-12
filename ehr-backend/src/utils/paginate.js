/**
 * Generic pagination + sorting for list endpoints.
 *   ?page=1&limit=10&sort=-date
 *
 * Usage (Person 2 uses this for every list endpoint):
 *   const { docs, pagination } = await paginate(LabResult, { patient: req.patient._id }, req.query, {
 *     allowedSort: ['date', 'testName'],
 *     defaultSort: '-date',
 *   });
 *   return sendList(res, 'labResults', docs, pagination);
 */
const MAX_LIMIT = 100;

function buildSort(sortParam, allowedSort, defaultSort) {
  const fields = String(sortParam || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && allowedSort.includes(s.replace(/^-/, '')));
  return (fields.length ? fields : [defaultSort]).join(' ');
}

async function paginate(Model, filter = {}, query = {}, opts = {}) {
  const { allowedSort = ['createdAt'], defaultSort = '-createdAt', populate, select } = opts;

  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), MAX_LIMIT);
  const sort = buildSort(query.sort, allowedSort, defaultSort);

  let q = Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);
  if (select) q = q.select(select);
  if (populate) q = q.populate(populate);

  const [docs, total] = await Promise.all([q, Model.countDocuments(filter)]);

  return {
    docs,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

module.exports = paginate;
