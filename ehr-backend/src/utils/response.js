/**
 * jSend helpers - the ONLY way controllers should build responses.
 *
 * sendSuccess(res, 200, { labResult })
 *   -> { status:'success', data:{ labResult } }
 *
 * sendList(res, 'labResults', docs, pagination)
 *   -> { status:'success', results, pagination, data:{ labResults:[...] } }
 */
exports.sendSuccess = (res, statusCode, data = null) =>
  res.status(statusCode).json({ status: 'success', data });

exports.sendList = (res, key, docs, pagination, statusCode = 200) =>
  res.status(statusCode).json({
    status: 'success',
    results: docs.length,
    pagination,
    data: { [key]: docs },
  });

exports.sendFail = (res, statusCode, message) =>
  res.status(statusCode).json({ status: 'fail', data: { message } });
