exports.isString = (para) => {
  return para.not().isEmpty().trim().isString();
};
