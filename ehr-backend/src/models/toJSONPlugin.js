// Contract: the id field is called "id" (string); no _id / __v in responses.
module.exports = function toJSONPlugin(schema) {
  schema.set('toJSON', {
    virtuals: false,
    versionKey: false,
    transform(doc, ret) {
      ret.id = String(ret._id);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  });
};
